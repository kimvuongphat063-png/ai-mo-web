export type VoiceStudioPlanId = "starter" | "creator-pro" | "studio-team";

export interface VoiceStudioPlan {
  id: VoiceStudioPlanId;
  appSlug: string;
  name: string;
  shortName: string;
  price: number;
  compareAt: number;
  unit: string;
  maxDevices: number;
  durationDays: number;
}

export const VOICE_STUDIO_PLANS: Record<VoiceStudioPlanId, VoiceStudioPlan> = {
  starter: {
    id: "starter",
    appSlug: "voice-studio:starter",
    name: "Gói 1 — STARTER (1 Tháng · 1 Máy)",
    shortName: "Voice Studio Starter (1 tháng)",
    price: 99_000,
    compareAt: 129_000,
    unit: "/ tháng",
    maxDevices: 1,
    durationDays: 30,
  },
  "creator-pro": {
    id: "creator-pro",
    appSlug: "voice-studio:creator-pro",
    name: "Gói 2 — CREATOR PRO (1 Năm · 2 Máy)",
    shortName: "Voice Studio Creator Pro (1 năm)",
    price: 249_000,
    compareAt: 499_000,
    unit: "/ năm",
    maxDevices: 2,
    durationDays: 365,
  },
  "studio-team": {
    id: "studio-team",
    appSlug: "voice-studio:studio-team",
    name: "Gói 3 — STUDIO / TEAM (1 Năm · 5 Máy)",
    shortName: "Voice Studio Studio/Team (1 năm)",
    price: 699_000,
    compareAt: 1_190_000,
    unit: "/ năm",
    maxDevices: 5,
    durationDays: 365,
  },
};

export function getVoiceStudioPlan(
  planId: string,
): VoiceStudioPlan | null {
  if (planId in VOICE_STUDIO_PLANS) {
    return VOICE_STUDIO_PLANS[planId as VoiceStudioPlanId];
  }
  return null;
}

export function getVoiceStudioPlanByAppSlug(
  appSlug: string,
): VoiceStudioPlan | null {
  return (
    Object.values(VOICE_STUDIO_PLANS).find((p) => p.appSlug === appSlug) ?? null
  );
}

export const DEFAULT_VOICE_STUDIO_DOWNLOAD_URL =
  "https://github.com/kimvuongphat063-png/ai-mo-web/releases/download/voice-studio-v1.0.0/AI_MO_STUDIO_Setup_v1.0.0.exe";

/**
 * Direct download URL for AI_MO_STUDIO_Setup_v1.0.0.exe.
 * Defaults to the official GitHub Release asset; overridable via
 * VOICE_STUDIO_DOWNLOAD_URL in Vercel Environment Variables.
 */
export function getVoiceStudioDownloadUrl(): string {
  const url =
    process.env.VOICE_STUDIO_DOWNLOAD_URL?.trim() ||
    process.env.NEXT_PUBLIC_VOICE_STUDIO_DOWNLOAD_URL?.trim() ||
    "";
  return url || DEFAULT_VOICE_STUDIO_DOWNLOAD_URL;
}
