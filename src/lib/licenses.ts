import "server-only";

import { randomBytes } from "node:crypto";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashHwid, signLicenseToken } from "@/lib/license-signing";

const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let cachedPrisma: PrismaClient | null = null;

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

export function normalizeLicenseKey(raw: string): string {
  return raw.trim().toUpperCase();
}

export function generateLicenseKey(prefix = "VS"): string {
  const bytes = randomBytes(16);
  const groups: string[] = [];
  for (let g = 0; g < 4; g++) {
    let chunk = "";
    for (let i = 0; i < 4; i++) {
      chunk += KEY_ALPHABET[bytes[g * 4 + i] % KEY_ALPHABET.length];
    }
    groups.push(chunk);
  }
  return `${prefix}-${groups.join("-")}`;
}

export type LicenseResult =
  | {
      ok: true;
      token: string;
      planName: string | null;
      expiresAt: string | null;
      offlineUntil: string;
      maxDevices: number;
      deviceIndex: number;
    }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
    };

function checkLicenseStatus(license: {
  status: string;
  expiresAt: Date | null;
}): { ok: false; status: number; code: string; message: string } | null {
  if (license.status === "revoked") {
    return {
      ok: false,
      status: 403,
      code: "revoked",
      message: "Mã giấy phép đã bị thu hồi.",
    };
  }
  if (license.status === "suspended") {
    return {
      ok: false,
      status: 403,
      code: "suspended",
      message: "Mã giấy phép đang bị tạm khoá.",
    };
  }
  if (license.expiresAt && license.expiresAt.getTime() < Date.now()) {
    return {
      ok: false,
      status: 403,
      code: "expired",
      message: "Giấy phép đã hết hạn.",
    };
  }
  return null;
}

function buildTokenResponse(
  license: {
    productSlug: string;
    planName: string | null;
    expiresAt: Date | null;
    offlineHours: number;
    maxDevices: number;
  },
  hwidHash: string,
  deviceIndex: number,
): LicenseResult {
  const nowMs = Date.now();
  const expMs = license.expiresAt ? license.expiresAt.getTime() : 0;
  const rawGraceMs = nowMs + license.offlineHours * 60 * 60 * 1000;
  const graceMs = expMs > 0 ? Math.min(rawGraceMs, expMs) : rawGraceMs;

  const token = signLicenseToken({
    p: license.productSlug,
    h: hwidHash,
    i: nowMs,
    e: expMs,
    g: graceMs,
  });

  return {
    ok: true,
    token,
    planName: license.planName,
    expiresAt: license.expiresAt ? license.expiresAt.toISOString() : null,
    offlineUntil: new Date(graceMs).toISOString(),
    maxDevices: license.maxDevices,
    deviceIndex,
  };
}

export async function activateLicense(input: {
  key: string;
  hwid: string;
  deviceName?: string | null;
  osInfo?: string | null;
  appVersion?: string | null;
}): Promise<LicenseResult> {
  const db = getPrisma();
  const key = normalizeLicenseKey(input.key);
  const hwidHash = hashHwid(input.hwid);

  const license = await db.license.findUnique({
    where: { key },
    include: {
      activations: {
        orderBy: { firstSeenAt: "asc" },
      },
    },
  });

  if (!license || license.deletedAt) {
    return {
      ok: false,
      status: 404,
      code: "invalid_key",
      message: "Mã giấy phép không tồn tại.",
    };
  }

  const statusErr = checkLicenseStatus(license);
  if (statusErr) return statusErr;

  const activeList = license.activations.filter((a) => !a.revoked);
  const existing = license.activations.find((a) => a.hwidHash === hwidHash);
  const now = new Date();

  if (existing && !existing.revoked) {
    await db.licenseActivation.update({
      where: { id: existing.id },
      data: {
        lastSeenAt: now,
        deviceName: input.deviceName ?? existing.deviceName,
        osInfo: input.osInfo ?? existing.osInfo,
        appVersion: input.appVersion ?? existing.appVersion,
      },
    });
    const deviceIndex =
      activeList.findIndex((a) => a.id === existing.id) + 1 || 1;
    return buildTokenResponse(license, hwidHash, deviceIndex);
  }

  if (activeList.length >= license.maxDevices) {
    return {
      ok: false,
      status: 403,
      code: "device_limit",
      message: `Mã giấy phép đã đạt giới hạn tối đa ${license.maxDevices} thiết bị. Hãy gỡ máy cũ trước khi kích hoạt máy mới.`,
    };
  }

  if (existing) {
    await db.licenseActivation.update({
      where: { id: existing.id },
      data: {
        revoked: false,
        revokedReason: null,
        lastSeenAt: now,
        deviceName: input.deviceName ?? existing.deviceName,
        osInfo: input.osInfo ?? existing.osInfo,
        appVersion: input.appVersion ?? existing.appVersion,
      },
    });
  } else {
    await db.licenseActivation.create({
      data: {
        licenseId: license.id,
        hwidHash,
        deviceName: input.deviceName ?? null,
        osInfo: input.osInfo ?? null,
        appVersion: input.appVersion ?? null,
        firstSeenAt: now,
        lastSeenAt: now,
      },
    });
  }

  return buildTokenResponse(license, hwidHash, activeList.length + 1);
}

export async function verifyLicense(input: {
  key: string;
  hwid: string;
  appVersion?: string | null;
}): Promise<LicenseResult> {
  const db = getPrisma();
  const key = normalizeLicenseKey(input.key);
  const hwidHash = hashHwid(input.hwid);

  const license = await db.license.findUnique({
    where: { key },
    include: {
      activations: {
        orderBy: { firstSeenAt: "asc" },
      },
    },
  });

  if (!license || license.deletedAt) {
    return {
      ok: false,
      status: 404,
      code: "invalid_key",
      message: "Mã giấy phép không tồn tại.",
    };
  }

  const statusErr = checkLicenseStatus(license);
  if (statusErr) return statusErr;

  const existing = license.activations.find((a) => a.hwidHash === hwidHash);
  if (!existing) {
    return {
      ok: false,
      status: 403,
      code: "not_activated",
      message: "Thiết bị chưa được kích hoạt với mã giấy phép này.",
    };
  }
  if (existing.revoked) {
    return {
      ok: false,
      status: 403,
      code: "device_revoked",
      message: "Thiết bị này đã bị gỡ khỏi giấy phép.",
    };
  }

  await db.licenseActivation.update({
    where: { id: existing.id },
    data: {
      lastSeenAt: new Date(),
      ...(input.appVersion ? { appVersion: input.appVersion } : {}),
    },
  });

  const activeList = license.activations.filter((a) => !a.revoked);
  const deviceIndex =
    activeList.findIndex((a) => a.id === existing.id) + 1 || 1;

  return buildTokenResponse(license, hwidHash, deviceIndex);
}

export async function deactivateLicense(input: {
  key: string;
  hwid: string;
}): Promise<{ ok: true }> {
  const db = getPrisma();
  const key = normalizeLicenseKey(input.key);
  const hwidHash = hashHwid(input.hwid);

  const license = await db.license.findUnique({
    where: { key },
    select: { id: true },
  });

  if (license) {
    await db.licenseActivation.updateMany({
      where: {
        licenseId: license.id,
        hwidHash,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedReason: "user_deactivated",
      },
    });
  }

  return { ok: true };
}

export async function listLicenses(filters: {
  search?: string;
  status?: string;
}) {
  const db = getPrisma();
  const search = filters.search?.trim();
  const status = filters.status?.trim();

  const where: Record<string, unknown> = { deletedAt: null };
  if (status && status !== "all") {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { key: { contains: search, mode: "insensitive" } },
      { buyerEmail: { contains: search, mode: "insensitive" } },
      { buyerName: { contains: search, mode: "insensitive" } },
      { planName: { contains: search, mode: "insensitive" } },
    ];
  }

  const rows = await db.license.findMany({
    where,
    include: {
      activations: {
        orderBy: { firstSeenAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return rows.map((l) => ({
    id: l.id,
    key: l.key,
    planName: l.planName,
    maxDevices: l.maxDevices,
    status: l.status,
    buyerName: l.buyerName,
    buyerEmail: l.buyerEmail,
    expiresAt: l.expiresAt ? l.expiresAt.toISOString() : null,
    offlineHours: l.offlineHours,
    note: l.note,
    createdAt: l.createdAt.toISOString(),
    activations: l.activations.map((a) => ({
      id: a.id,
      deviceName: a.deviceName,
      osInfo: a.osInfo,
      appVersion: a.appVersion,
      firstSeenAt: a.firstSeenAt.toISOString(),
      lastSeenAt: a.lastSeenAt.toISOString(),
      revoked: a.revoked,
      revokedReason: a.revokedReason,
      hwidPrefix: a.hwidHash.slice(0, 10),
    })),
  }));
}

export async function createLicenses(input: {
  quantity: number;
  maxDevices: number;
  planName?: string | null;
  buyerName?: string | null;
  buyerEmail?: string | null;
  expiresAt?: Date | null;
  offlineHours?: number;
  note?: string | null;
  productSlug?: string;
}): Promise<string[]> {
  const db = getPrisma();
  const created: string[] = [];
  const qty = Math.min(Math.max(Math.trunc(input.quantity), 1), 100);
  const maxDevices = Math.min(Math.max(Math.trunc(input.maxDevices), 1), 10);
  const offlineHours = input.offlineHours ?? 168;
  const productSlug = input.productSlug ?? "voice-studio";

  for (let i = 0; i < qty; i++) {
    let key = generateLicenseKey("VS");
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await db.license.findUnique({
        where: { key },
        select: { id: true },
      });
      if (!exists) break;
      key = generateLicenseKey("VS");
    }

    await db.license.create({
      data: {
        key,
        productSlug,
        planName: input.planName?.trim() || null,
        maxDevices,
        buyerName: input.buyerName?.trim() || null,
        buyerEmail: input.buyerEmail?.trim() || null,
        expiresAt: input.expiresAt ?? null,
        offlineHours,
        note: input.note?.trim() || null,
      },
    });
    created.push(key);
  }

  return created;
}

export async function patchLicenseAction(
  id: string,
  action: "suspend" | "activate" | "revoke" | "revoke_activation",
  activationId?: string,
): Promise<{ ok: boolean; error?: string }> {
  const db = getPrisma();
  const existing = await db.license.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return { ok: false, error: "Không tìm thấy mã giấy phép." };
  }

  if (action === "suspend") {
    await db.license.update({ where: { id }, data: { status: "suspended" } });
    return { ok: true };
  }
  if (action === "activate") {
    await db.license.update({ where: { id }, data: { status: "active" } });
    return { ok: true };
  }
  if (action === "revoke") {
    await db.license.update({ where: { id }, data: { status: "revoked" } });
    return { ok: true };
  }
  if (action === "revoke_activation") {
    if (!activationId) {
      return { ok: false, error: "Thiếu activationId." };
    }
    await db.licenseActivation.updateMany({
      where: { id: activationId, licenseId: id },
      data: { revoked: true, revokedReason: "admin_revoked" },
    });
    return { ok: true };
  }

  return { ok: false, error: "Thao tác không hợp lệ." };
}
