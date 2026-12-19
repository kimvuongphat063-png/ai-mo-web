export type VoiceStudioPlanId = "lifetime";

export interface VoiceStudioPlan {
  id: VoiceStudioPlanId;
  appSlug: string;
  name: string;
  shortName: string;
  price: number;
  compareAt: number;
  unit: string;
  maxDevices: number;
  /** null = lifetime / never expires */
  durationDays: number | null;
}

export const VOICE_STUDIO_PLANS: Record<VoiceStudioPlanId, VoiceStudioPlan> = {
  lifetime: {
    id: "lifetime",
    appSlug: "voice-studio:lifetime",
    name: "Voice Studio — Bản Quyền Trọn Đời (1–2 Máy)",
    shortName: "Voice Studio Trọn Đời (1–2 máy)",
    price: 199_000,
    compareAt: 499_000,
    unit: "trọn đời",
    maxDevices: 2,
    durationDays: null,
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
