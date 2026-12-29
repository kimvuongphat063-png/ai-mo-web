export const WELCOME_FREE_CREDITS = 7;

export const DAILY_FREE_QUOTA = {
  image: 5,
  video: 1,
} as const;

export const CREDIT_COSTS = {
  image: 1,
  video: 3,
  video_pro: 5,
  channel_unlock: 5,
} as const;

export type CreditUsageAction = keyof typeof CREDIT_COSTS;

export type CreditPackId = "pack-50" | "pack-150" | "pack-500";

export interface CreditPack {
  id: CreditPackId;
  name: string;
  credits: number;
  price: number;
  compareAt?: number;
  badge?: string;
  highlight?: boolean;
  subtitle: string;
}

export const CREDIT_PACKS: Record<CreditPackId, CreditPack> = {
  "pack-50": {
    id: "pack-50",
    name: "Gói Cơ Bản",
    credits: 50,
    price: 29_000,
    subtitle: "50 ảnh hoặc ~16 video · 580đ/lượt",
  },
  "pack-150": {
    id: "pack-150",
    name: "Gói Creator",
    credits: 150,
    price: 59_000,
    compareAt: 89_000,
    badge: "PHỔ BIẾN NHẤT",
    highlight: true,
    subtitle: "150 ảnh hoặc 50 video · chỉ 393đ/lượt",
  },
  "pack-500": {
    id: "pack-500",
    name: "Gói Studio",
    credits: 500,
    price: 149_000,
    compareAt: 290_000,
    badge: "TIẾT KIỆM NHẤT",
    subtitle: "500 ảnh hoặc ~166 video · chỉ 298đ/lượt",
  },
};

export function getCreditPack(packId: string): CreditPack | null {
  if (packId in CREDIT_PACKS) {
    return CREDIT_PACKS[packId as CreditPackId];
  }
  return null;
}

export function buildCreditOrderAppSlug(
  packId: CreditPackId,
  userId: string,
): string {
  return `credits:${packId}:${userId}`;
}

export function parseCreditOrderAppSlug(
  appSlug: string,
): { packId: CreditPackId; userId: string } | null {
  if (!appSlug.startsWith("credits:")) return null;
  const parts = appSlug.split(":");
  if (parts.length < 3) return null;
  const packId = parts[1];
  const userId = parts.slice(2).join(":");
  if (!userId || !(packId in CREDIT_PACKS)) return null;
  return { packId: packId as CreditPackId, userId };
}
