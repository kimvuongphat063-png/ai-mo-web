import "server-only";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { HTML_APPS } from "@/lib/apps-data";
import { buildVietQrUrl, isPaidAppRecipient } from "@/lib/coffee-payment";
import {
  getVoiceStudioPlan,
  getVoiceStudioPlanByAppSlug,
  type VoiceStudioPlanId,
} from "@/lib/voice-studio-plans";
import {
  getStudioDownloaderPlan,
  getStudioDownloaderPlanByAppSlug,
  type StudioDownloaderPlanId,
} from "@/lib/studio-downloader-plans";
import { generateLicenseKey } from "@/lib/licenses";
import {
  buildCreditOrderAppSlug,
  getCreditPack,
  type CreditPackId,
} from "@/lib/credit-packs";
import { ensureCreditsForPaidOrder } from "@/lib/credits";

const ORDER_TTL_MS = 30 * 60 * 1000; // 30 minutes
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let cachedPrisma: any = null;

function getPrisma() {
  if (!cachedPrisma) {
    const url = process.env.DATABASE_URL;
    const adapter = url ? new PrismaPg({ connectionString: url }) : undefined;
    cachedPrisma = new (PrismaClient as any)(adapter ? { adapter } : {});
  }
  return cachedPrisma;
}

export function generateTransferCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `AIMO${suffix}`;
}

export function generateOrderId(): string {
  return `COF-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export interface CreatedCoffeeOrder {
  orderId: string;
  transferCode: string;
  appSlug: string;
  amount: number;
  status: string;
  expiresAt: string;
  qrUrl: string;
}

export async function createCoffeeOrder(
  appSlug: string,
  requestedAmount?: number
): Promise<CreatedCoffeeOrder> {
  const app = HTML_APPS.find((a) => a.slug === appSlug);
  if (!app || !app.coffeePrice || app.coffeePrice <= 0) {
    throw new Error("Ứng dụng không thuộc danh sách mở khóa cà phê");
  }

  const minAmount = app.coffeePrice;
  const amount =
    typeof requestedAmount === "number" && Number.isFinite(requestedAmount) && requestedAmount >= minAmount
      ? Math.round(requestedAmount)
      : minAmount;

  const db = getPrisma();
  const expiresAt = new Date(Date.now() + ORDER_TTL_MS);

  // Retry once on rare transferCode collision
  for (let attempt = 0; attempt < 3; attempt++) {
    const orderId = generateOrderId();
    const transferCode = generateTransferCode();
    try {
      const created = await db.coffeeOrder.create({
        data: {
          orderId,
          transferCode,
          appSlug,
          amount,
          status: "pending",
          expiresAt,
        },
      });
      return {
        orderId: created.orderId,
        transferCode: created.transferCode,
        appSlug: created.appSlug,
        amount: created.amount,
        status: created.status,
        expiresAt: created.expiresAt.toISOString(),
        qrUrl: buildVietQrUrl(created.amount, created.transferCode),
      };
    } catch (err: any) {
      if (attempt === 2) throw err;
    }
  }

  throw new Error("Không thể khởi tạo mã thanh toán");
}

export interface CoffeeOrderStatusResult {
  orderId: string;
  appSlug: string;
  amount: number;
  status: "pending" | "paid" | "expired";
  paidAt: string | null;
  expiresAt: string;
}

export async function getCoffeeOrderStatus(
  orderId: string
): Promise<CoffeeOrderStatusResult | null> {
  const db = getPrisma();
  const order = await db.coffeeOrder.findUnique({
    where: { orderId },
  });
  if (!order) return null;

  let status = order.status as "pending" | "paid" | "expired";
  if (status === "pending" && order.expiresAt.getTime() < Date.now()) {
    status = "expired";
    await db.coffeeOrder
      .update({
        where: { orderId },
        data: { status: "expired" },
      })
      .catch(() => {});
  }

  return {
    orderId: order.orderId,
    appSlug: order.appSlug,
    amount: order.amount,
    status,
    paidAt: order.paidAt ? order.paidAt.toISOString() : null,
    expiresAt: order.expiresAt.toISOString(),
  };
}

export async function verifyPaidCoffeeOrder(
  orderId: string,
  appSlug: string
): Promise<boolean> {
  if (!orderId || !appSlug) return false;
  try {
    const db = getPrisma();
    const order = await db.coffeeOrder.findUnique({
      where: { orderId },
      select: { appSlug: true, status: true },
    });
    return Boolean(order && order.appSlug === appSlug && order.status === "paid");
  } catch {
    return false;
  }
}

export interface SepayWebhookPayload {
  id?: number;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  subAccount?: string | null;
  code?: string | null;
  content?: string;
  transferType?: string;
  description?: string;
  transferAmount?: number;
  accumulated?: number;
  referenceCode?: string;
}

export function extractTransferCode(text: string | null | undefined): string | null {
  if (!text) return null;
  const match = text.toUpperCase().match(/AIMO[A-Z0-9]{6}/);
  return match ? match[0] : null;
}

export async function processSepayWebhook(payload: SepayWebhookPayload): Promise<{
  matched: boolean;
  reason?: string;
  orderId?: string;
}> {
  if (payload.transferType !== "in") {
    return { matched: false, reason: "ignored_outgoing" };
  }

  if (!isPaidAppRecipient(payload.gateway, payload.subAccount)) {
    return { matched: false, reason: "wrong_recipient" };
  }

  const transferAmount = Number(payload.transferAmount || 0);
  if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
    return { matched: false, reason: "invalid_amount" };
  }

  const candidateCode =
    extractTransferCode(payload.content) ||
    extractTransferCode(payload.code) ||
    extractTransferCode(payload.description);

  if (!candidateCode) {
    return { matched: false, reason: "no_transfer_code" };
  }

  const db = getPrisma();

  // Idempotency check by SePay transaction ID
  if (typeof payload.id === "number") {
    const existingByTx = await db.coffeeOrder.findUnique({
      where: { sepayTxId: payload.id },
      select: { orderId: true },
    });
    if (existingByTx) {
      return { matched: true, reason: "already_processed", orderId: existingByTx.orderId };
    }
  }

  const order = await db.coffeeOrder.findUnique({
    where: { transferCode: candidateCode },
  });

  if (!order) {
    return { matched: false, reason: "order_not_found" };
  }

  if (order.status === "paid") {
    return { matched: true, reason: "already_paid", orderId: order.orderId };
  }

  if (transferAmount < order.amount) {
    return { matched: false, reason: "underpaid", orderId: order.orderId };
  }

  await db.coffeeOrder.update({
    where: { id: order.id },
    data: {
      status: "paid",
      paidAt: new Date(),
      paidAmount: Math.round(transferAmount),
      sepayTxId: typeof payload.id === "number" ? payload.id : null,
      referenceCode: payload.referenceCode || null,
      gateway: payload.gateway || null,
    },
  });

  // Auto-issue License Key for Voice Studio orders immediately on payment
  if (order.appSlug.startsWith("voice-studio:")) {
    await ensureLicenseForVoiceStudioOrder({
      orderId: order.orderId,
      appSlug: order.appSlug,
    }).catch((err) => {
      console.error("[SePay Webhook] Auto-issue Voice Studio license failed:", err);
    });
  }

  // Auto-issue License Key for Studio Downloader orders immediately on payment
  if (order.appSlug.startsWith("studio-downloader:")) {
    await ensureLicenseForStudioDownloaderOrder({
      orderId: order.orderId,
      appSlug: order.appSlug,
    }).catch((err) => {
      console.error("[SePay Webhook] Auto-issue Studio Downloader license failed:", err);
    });
  }

  // Auto-credit user wallet for Credit Pack orders immediately on payment
  if (order.appSlug.startsWith("credits:")) {
    await ensureCreditsForPaidOrder({
      orderId: order.orderId,
      appSlug: order.appSlug,
    }).catch((err) => {
      console.error("[SePay Webhook] Auto-credit wallet failed:", err);
    });
  }

  return { matched: true, orderId: order.orderId };
}

export async function createCreditTopupOrder(
  packId: CreditPackId,
  userId: string
): Promise<CreatedCoffeeOrder> {
  const pack = getCreditPack(packId);
  if (!pack) {
    throw new Error("Gói nạp Credit không hợp lệ");
  }

  const db = getPrisma();
  const expiresAt = new Date(Date.now() + ORDER_TTL_MS);
  const appSlug = buildCreditOrderAppSlug(packId, userId);

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderId = generateOrderId();
    const transferCode = generateTransferCode();
    try {
      const created = await db.coffeeOrder.create({
        data: {
          orderId,
          transferCode,
          appSlug,
          amount: pack.price,
          status: "pending",
          expiresAt,
        },
      });
      return {
        orderId: created.orderId,
        transferCode: created.transferCode,
        appSlug: created.appSlug,
        amount: created.amount,
        status: created.status,
        expiresAt: created.expiresAt.toISOString(),
        qrUrl: buildVietQrUrl(created.amount, created.transferCode),
      };
    } catch (err: any) {
      if (attempt === 2) throw err;
    }
  }

  throw new Error("Không thể khởi tạo mã QR nạp Credit");
}

export async function createVoiceStudioOrder(
  planId: VoiceStudioPlanId
): Promise<CreatedCoffeeOrder> {
  const plan = getVoiceStudioPlan(planId);
  if (!plan) {
    throw new Error("Gói Voice Studio không hợp lệ");
  }

  const db = getPrisma();
  const expiresAt = new Date(Date.now() + ORDER_TTL_MS);

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderId = generateOrderId();
    const transferCode = generateTransferCode();
    try {
      const created = await db.coffeeOrder.create({
        data: {
          orderId,
          transferCode,
          appSlug: plan.appSlug,
          amount: plan.price,
          status: "pending",
          expiresAt,
        },
      });
      return {
        orderId: created.orderId,
        transferCode: created.transferCode,
        appSlug: created.appSlug,
        amount: created.amount,
        status: created.status,
        expiresAt: created.expiresAt.toISOString(),
        qrUrl: buildVietQrUrl(created.amount, created.transferCode),
      };
    } catch (err: any) {
      if (attempt === 2) throw err;
    }
  }

  throw new Error("Không thể khởi tạo mã thanh toán");
}

export async function ensureLicenseForVoiceStudioOrder(input: {
  orderId: string;
  appSlug: string;
  buyerEmail?: string | null;
  buyerName?: string | null;
}): Promise<{
  key: string;
  planName: string | null;
  maxDevices: number;
  expiresAt: string | null;
} | null> {
  const plan = getVoiceStudioPlanByAppSlug(input.appSlug);
  if (!plan) return null;

  const db = getPrisma();
  const existing = await db.license.findFirst({
    where: { orderId: input.orderId, deletedAt: null },
  });

  if (existing) {
    // Attach buyer email/name if provided after webhook creation
    if (
      (!existing.buyerEmail && input.buyerEmail) ||
      (!existing.buyerName && input.buyerName)
    ) {
      await db.license
        .update({
          where: { id: existing.id },
          data: {
            ...(input.buyerEmail && !existing.buyerEmail
              ? { buyerEmail: input.buyerEmail.trim() }
              : {}),
            ...(input.buyerName && !existing.buyerName
              ? { buyerName: input.buyerName.trim() }
              : {}),
          },
        })
        .catch(() => {});
    }
    return {
      key: existing.key,
      planName: existing.planName,
      maxDevices: existing.maxDevices,
      expiresAt: existing.expiresAt ? existing.expiresAt.toISOString() : null,
    };
  }

  let key = generateLicenseKey("VS");
  for (let attempt = 0; attempt < 5; attempt++) {
    const dup = await db.license.findUnique({
      where: { key },
      select: { id: true },
    });
    if (!dup) break;
    key = generateLicenseKey("VS");
  }

  const expiresAt =
    plan.durationDays !== null
      ? new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000)
      : null;

  const created = await db.license.create({
    data: {
      key,
      productSlug: "voice-studio",
      planName: plan.shortName,
      maxDevices: plan.maxDevices,
      expiresAt,
      status: "active",
      buyerEmail: input.buyerEmail?.trim() || null,
      buyerName: input.buyerName?.trim() || null,
      orderId: input.orderId,
      offlineHours: 168,
      note: `Tự động cấp qua SePay (${input.orderId})`,
    },
  });

  return {
    key: created.key,
    planName: created.planName,
    maxDevices: created.maxDevices,
    expiresAt: created.expiresAt ? created.expiresAt.toISOString() : null,
  };
}

export async function createStudioDownloaderOrder(
  planId: StudioDownloaderPlanId
): Promise<CreatedCoffeeOrder> {
  const plan = getStudioDownloaderPlan(planId);
  if (!plan) {
    throw new Error("Gói AI Mở Studio không hợp lệ");
  }

  const db = getPrisma();
  const expiresAt = new Date(Date.now() + ORDER_TTL_MS);

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderId = generateOrderId();
    const transferCode = generateTransferCode();
    try {
      const created = await db.coffeeOrder.create({
        data: {
          orderId,
          transferCode,
          appSlug: plan.appSlug,
          amount: plan.price,
          status: "pending",
          expiresAt,
        },
      });
      return {
        orderId: created.orderId,
        transferCode: created.transferCode,
        appSlug: created.appSlug,
        amount: created.amount,
        status: created.status,
        expiresAt: created.expiresAt.toISOString(),
        qrUrl: buildVietQrUrl(created.amount, created.transferCode),
      };
    } catch (err: any) {
      if (attempt === 2) throw err;
    }
  }

  throw new Error("Không thể khởi tạo mã thanh toán");
}

export async function ensureLicenseForStudioDownloaderOrder(input: {
  orderId: string;
  appSlug: string;
  buyerEmail?: string | null;
  buyerName?: string | null;
}): Promise<{
  key: string;
  planName: string | null;
  maxDevices: number;
  expiresAt: string | null;
} | null> {
  const plan = getStudioDownloaderPlanByAppSlug(input.appSlug);
  if (!plan) return null;

  const db = getPrisma();
  const existing = await db.license.findFirst({
    where: { orderId: input.orderId, deletedAt: null },
  });

  if (existing) {
    if (
      (!existing.buyerEmail && input.buyerEmail) ||
      (!existing.buyerName && input.buyerName)
    ) {
      await db.license
        .update({
          where: { id: existing.id },
          data: {
            ...(input.buyerEmail && !existing.buyerEmail
              ? { buyerEmail: input.buyerEmail.trim() }
              : {}),
            ...(input.buyerName && !existing.buyerName
              ? { buyerName: input.buyerName.trim() }
              : {}),
          },
        })
        .catch(() => {});
    }
    return {
      key: existing.key,
      planName: existing.planName,
      maxDevices: existing.maxDevices,
      expiresAt: existing.expiresAt ? existing.expiresAt.toISOString() : null,
    };
  }

  let key = generateLicenseKey("SD");
  for (let attempt = 0; attempt < 5; attempt++) {
    const dup = await db.license.findUnique({
      where: { key },
      select: { id: true },
    });
    if (!dup) break;
    key = generateLicenseKey("SD");
  }

  const expiresAt =
    plan.durationDays !== null
      ? new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000)
      : null;

  const created = await db.license.create({
    data: {
      key,
      productSlug: "studio-downloader",
      planName: plan.shortName,
      maxDevices: plan.maxDevices,
      expiresAt,
      status: "active",
      buyerEmail: input.buyerEmail?.trim() || null,
      buyerName: input.buyerName?.trim() || null,
      orderId: input.orderId,
      offlineHours: 168,
      note: `Tự động cấp qua SePay (${input.orderId})`,
    },
  });

  return {
    key: created.key,
    planName: created.planName,
    maxDevices: created.maxDevices,
    expiresAt: created.expiresAt ? created.expiresAt.toISOString() : null,
  };
}
