import "server-only";

import { randomBytes } from "node:crypto";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  CREDIT_COSTS,
  WELCOME_FREE_CREDITS,
  getCreditPack,
  parseCreditOrderAppSlug,
  type CreditUsageAction,
} from "@/lib/credit-packs";

let cachedPrisma: PrismaClient | null = null;
let tablesEnsured = false;

function getPrisma(): PrismaClient {
  if (!cachedPrisma) {
    const url = process.env.DATABASE_URL;
    const adapter = url ? new PrismaPg({ connectionString: url }) : undefined;
    cachedPrisma = new (PrismaClient as unknown as new (opts: unknown) => PrismaClient)(
      adapter ? { adapter } : {},
    );
  }
  return cachedPrisma;
}

/**
 * Ensures UserCreditWallet and CreditTransaction tables exist in PostgreSQL
 * (idempotent DDL executed at most once per server instance).
 */
async function ensureCreditTables(): Promise<void> {
  if (tablesEnsured) return;
  const db = getPrisma();
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "UserCreditWallet" (
      "userId" TEXT NOT NULL PRIMARY KEY,
      "balance" INTEGER NOT NULL DEFAULT ${WELCOME_FREE_CREDITS},
      "totalPurchased" INTEGER NOT NULL DEFAULT 0,
      "totalSpent" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "CreditTransaction" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "delta" INTEGER NOT NULL,
      "reason" TEXT NOT NULL,
      "refId" TEXT UNIQUE,
      "balanceAfter" INTEGER NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await db.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "CreditTransaction_userId_createdAt_idx"
    ON "CreditTransaction"("userId", "createdAt");
  `);
  tablesEnsured = true;
}

function makeTxId(): string {
  return `ctx_${Date.now().toString(36)}_${randomBytes(5).toString("hex")}`;
}

export async function getOrCreateWallet(userId: string) {
  await ensureCreditTables();
  const db = getPrisma();

  const existing = await db.userCreditWallet.findUnique({
    where: { userId },
  });
  if (existing) return existing;

  try {
    const created = await db.userCreditWallet.create({
      data: {
        userId,
        balance: WELCOME_FREE_CREDITS,
      },
    });
    await db.creditTransaction
      .create({
        data: {
          id: makeTxId(),
          userId,
          delta: WELCOME_FREE_CREDITS,
          reason: "welcome_bonus",
          refId: `welcome:${userId}`,
          balanceAfter: WELCOME_FREE_CREDITS,
        },
      })
      .catch(() => {});
    return created;
  } catch {
    // Handle concurrent first-load race cleanly
    const retry = await db.userCreditWallet.findUnique({
      where: { userId },
    });
    if (retry) return retry;
    throw new Error("Không thể khởi tạo ví Credit.");
  }
}

export async function consumeCredits(
  userId: string,
  action: CreditUsageAction,
  toolSlug = "xoa-logo-anh-video",
): Promise<
  | { ok: true; balance: number; cost: number }
  | { ok: false; balance: number; required: number }
> {
  await getOrCreateWallet(userId);
  const db = getPrisma();
  const cost = CREDIT_COSTS[action];

  return await db.$transaction(async (tx) => {
    // Atomic conditional decrement so concurrent clicks never underflow
    const updated = await tx.userCreditWallet.updateMany({
      where: {
        userId,
        balance: { gte: cost },
      },
      data: {
        balance: { decrement: cost },
        totalSpent: { increment: cost },
      },
    });

    const wallet = await tx.userCreditWallet.findUnique({
      where: { userId },
    });
    const balance = wallet?.balance ?? 0;

    if (updated.count === 0) {
      return { ok: false as const, balance, required: cost };
    }

    await tx.creditTransaction.create({
      data: {
        id: makeTxId(),
        userId,
        delta: -cost,
        reason: `use:${toolSlug}:${action}`,
        balanceAfter: balance,
      },
    });

    return { ok: true as const, balance, cost };
  });
}

export async function ensureCreditsForPaidOrder(input: {
  orderId: string;
  appSlug: string;
}): Promise<{ addedCredits: number; balance: number } | null> {
  const parsed = parseCreditOrderAppSlug(input.appSlug);
  if (!parsed) return null;
  const pack = getCreditPack(parsed.packId);
  if (!pack) return null;

  await getOrCreateWallet(parsed.userId);
  const db = getPrisma();
  const refId = `topup:${input.orderId}`;

  return await db.$transaction(async (tx) => {
    const existingTx = await tx.creditTransaction.findUnique({
      where: { refId },
    });
    if (existingTx) {
      const wallet = await tx.userCreditWallet.findUnique({
        where: { userId: parsed.userId },
      });
      return {
        addedCredits: pack.credits,
        balance: wallet?.balance ?? existingTx.balanceAfter,
      };
    }

    const updatedWallet = await tx.userCreditWallet.update({
      where: { userId: parsed.userId },
      data: {
        balance: { increment: pack.credits },
        totalPurchased: { increment: pack.credits },
      },
    });

    await tx.creditTransaction.create({
      data: {
        id: makeTxId(),
        userId: parsed.userId,
        delta: pack.credits,
        reason: `topup_sepay:${pack.id}`,
        refId,
        balanceAfter: updatedWallet.balance,
      },
    });

    return {
      addedCredits: pack.credits,
      balance: updatedWallet.balance,
    };
  });
}
