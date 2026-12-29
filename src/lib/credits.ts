import "server-only";

import { randomBytes } from "node:crypto";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  CREDIT_COSTS,
  DAILY_FREE_QUOTA,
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

/** Current date string YYYY-MM-DD in Vietnam time (UTC+7). */
export function getVietnamDateKey(now = new Date()): string {
  const vnMs = now.getTime() + 7 * 60 * 60 * 1000;
  return new Date(vnMs).toISOString().slice(0, 10);
}

/**
 * Ensures UserCreditWallet (including daily quota columns) and CreditTransaction
 * exist in PostgreSQL. Safe & idempotent on every cold start.
 */
async function ensureCreditTables(): Promise<void> {
  if (tablesEnsured) return;
  const db = getPrisma();
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "UserCreditWallet" (
      "userId" TEXT NOT NULL PRIMARY KEY,
      "balance" INTEGER NOT NULL DEFAULT ${WELCOME_FREE_CREDITS},
      "dailyImageLeft" INTEGER NOT NULL DEFAULT ${DAILY_FREE_QUOTA.image},
      "dailyVideoLeft" INTEGER NOT NULL DEFAULT ${DAILY_FREE_QUOTA.video},
      "dailyResetDate" TEXT NOT NULL DEFAULT '',
      "totalPurchased" INTEGER NOT NULL DEFAULT 0,
      "totalSpent" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  // Idempotent column migrations if table was created before daily reset columns
  await db.$executeRawUnsafe(`
    ALTER TABLE "UserCreditWallet"
      ADD COLUMN IF NOT EXISTS "dailyImageLeft" INTEGER NOT NULL DEFAULT ${DAILY_FREE_QUOTA.image},
      ADD COLUMN IF NOT EXISTS "dailyVideoLeft" INTEGER NOT NULL DEFAULT ${DAILY_FREE_QUOTA.video},
      ADD COLUMN IF NOT EXISTS "dailyResetDate" TEXT NOT NULL DEFAULT '';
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
  const todayVn = getVietnamDateKey();

  let wallet = await db.userCreditWallet.findUnique({
    where: { userId },
  });

  if (!wallet) {
    try {
      wallet = await db.userCreditWallet.create({
        data: {
          userId,
          balance: WELCOME_FREE_CREDITS,
          dailyImageLeft: DAILY_FREE_QUOTA.image,
          dailyVideoLeft: DAILY_FREE_QUOTA.video,
          dailyResetDate: todayVn,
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
      return wallet;
    } catch {
      wallet = await db.userCreditWallet.findUnique({
        where: { userId },
      });
      if (!wallet) throw new Error("Không thể khởi tạo ví Credit.");
    }
  }

  // Lazy midnight reset (00:00 Vietnam time, UTC+7) — zero cron jobs needed!
  if (wallet.dailyResetDate !== todayVn) {
    wallet = await db.userCreditWallet.update({
      where: { userId },
      data: {
        dailyImageLeft: DAILY_FREE_QUOTA.image,
        dailyVideoLeft: DAILY_FREE_QUOTA.video,
        dailyResetDate: todayVn,
      },
    });
  }

  return wallet;
}

export async function consumeCredits(
  userId: string,
  action: CreditUsageAction,
  toolSlug = "xoa-logo-anh-video",
): Promise<
  | {
      ok: true;
      usedSource: "daily_free" | "credit_wallet";
      balance: number;
      dailyImageLeft: number;
      dailyVideoLeft: number;
      cost: number;
    }
  | {
      ok: false;
      balance: number;
      dailyImageLeft: number;
      dailyVideoLeft: number;
      required: number;
    }
> {
  await getOrCreateWallet(userId);
  const db = getPrisma();
  const cost = CREDIT_COSTS[action];
  const todayVn = getVietnamDateKey();

  return await db.$transaction(async (tx) => {
    let wallet = await tx.userCreditWallet.findUnique({
      where: { userId },
    });
    if (!wallet) {
      return {
        ok: false as const,
        balance: 0,
        dailyImageLeft: 0,
        dailyVideoLeft: 0,
        required: cost,
      };
    }

    // Ensure midnight reset inside the transaction too
    if (wallet.dailyResetDate !== todayVn) {
      wallet = await tx.userCreditWallet.update({
        where: { userId },
        data: {
          dailyImageLeft: DAILY_FREE_QUOTA.image,
          dailyVideoLeft: DAILY_FREE_QUOTA.video,
          dailyResetDate: todayVn,
        },
      });
    }

    // 1) Try daily free quota first (5 images / 1 video per day)
    if (action === "image" && wallet.dailyImageLeft > 0) {
      const updated = await tx.userCreditWallet.updateMany({
        where: { userId, dailyResetDate: todayVn, dailyImageLeft: { gte: 1 } },
        data: { dailyImageLeft: { decrement: 1 } },
      });
      if (updated.count > 0) {
        const after = await tx.userCreditWallet.findUnique({ where: { userId } });
        return {
          ok: true as const,
          usedSource: "daily_free" as const,
          balance: after?.balance ?? wallet.balance,
          dailyImageLeft: after?.dailyImageLeft ?? wallet.dailyImageLeft - 1,
          dailyVideoLeft: after?.dailyVideoLeft ?? wallet.dailyVideoLeft,
          cost: 0,
        };
      }
    } else if (action === "video" && wallet.dailyVideoLeft > 0) {
      const updated = await tx.userCreditWallet.updateMany({
        where: { userId, dailyResetDate: todayVn, dailyVideoLeft: { gte: 1 } },
        data: { dailyVideoLeft: { decrement: 1 } },
      });
      if (updated.count > 0) {
        const after = await tx.userCreditWallet.findUnique({ where: { userId } });
        return {
          ok: true as const,
          usedSource: "daily_free" as const,
          balance: after?.balance ?? wallet.balance,
          dailyImageLeft: after?.dailyImageLeft ?? wallet.dailyImageLeft,
          dailyVideoLeft: after?.dailyVideoLeft ?? wallet.dailyVideoLeft - 1,
          cost: 0,
        };
      }
    }

    // 2) Otherwise deduct from persistent Credit Wallet (7 welcome + purchased credits)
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

    const after = await tx.userCreditWallet.findUnique({
      where: { userId },
    });
    const balance = after?.balance ?? 0;
    const dailyImageLeft = after?.dailyImageLeft ?? 0;
    const dailyVideoLeft = after?.dailyVideoLeft ?? 0;

    if (updated.count === 0) {
      return {
        ok: false as const,
        balance,
        dailyImageLeft,
        dailyVideoLeft,
        required: cost,
      };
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

    return {
      ok: true as const,
      usedSource: "credit_wallet" as const,
      balance,
      dailyImageLeft,
      dailyVideoLeft,
      cost,
    };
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

/**
 * Idempotently refunds credits if an external GPU job (e.g. ProPainter) fails.
 */
export async function refundCredits(
  userId: string,
  amount: number,
  refId: string,
  reason = "refund_gpu_failed",
): Promise<{ refunded: boolean; balance: number }> {
  await getOrCreateWallet(userId);
  const db = getPrisma();
  const safeRef = `refund:${refId}`;

  return await db.$transaction(async (tx) => {
    const existing = await tx.creditTransaction.findUnique({
      where: { refId: safeRef },
    });
    if (existing) {
      const w = await tx.userCreditWallet.findUnique({ where: { userId } });
      return { refunded: false, balance: w?.balance ?? existing.balanceAfter };
    }

    const updated = await tx.userCreditWallet.update({
      where: { userId },
      data: {
        balance: { increment: amount },
        totalSpent: { decrement: Math.min(amount, 0) }, // keep monotonic or adjust below
      },
    });

    await tx.creditTransaction.create({
      data: {
        id: makeTxId(),
        userId,
        delta: amount,
        reason,
        refId: safeRef,
        balanceAfter: updated.balance,
      },
    });

    return { refunded: true, balance: updated.balance };
  });
}
