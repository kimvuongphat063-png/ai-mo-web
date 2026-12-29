export type StudioDownloaderPlanId = "monthly" | "yearly" | "agency";

export interface StudioDownloaderPlan {
  id: StudioDownloaderPlanId;
  appSlug: string;
  name: string;
  shortName: string;
  price: number;
  compareAt: number;
  unit: string;
  maxDevices: number;
  /** null = lifetime; number = days */
  durationDays: number | null;
  badge?: string;
  highlight?: boolean;
  subtitle: string;
  perks: string[];
}

export const STUDIO_DOWNLOADER_PLANS: Record<
  StudioDownloaderPlanId,
  StudioDownloaderPlan
> = {
  monthly: {
    id: "monthly",
    appSlug: "studio-downloader:monthly",
    name: "AI Mở Studio — Gói Creator Tháng",
    shortName: "AI Mở Studio Creator (1 tháng · 2 máy)",
    price: 129_000,
    compareAt: 199_000,
    unit: "/ tháng",
    maxDevices: 2,
    durationDays: 30,
    subtitle: "Linh hoạt theo tháng · Đủ 6 nền tảng",
    perks: [
      "Tải hàng loạt không giới hạn TikTok, Douyin, RedNote, FB, IG, YouTube",
      "Quét bài đăng & chỉ số tương tác Fanpage đối thủ, xuất Excel (.csv)",
      "Dùng cho 1–2 máy tính Windows · Hủy/đổi máy tự động",
      "Tích hợp AI Dubbing (dịch & lồng tiếng video tự động)",
    ],
  },
  yearly: {
    id: "yearly",
    appSlug: "studio-downloader:yearly",
    name: "AI Mở Studio — Gói Creator Năm",
    shortName: "AI Mở Studio Creator (1 năm · 2 máy)",
    price: 890_000,
    compareAt: 1_548_000,
    unit: "/ năm",
    maxDevices: 2,
    durationDays: 365,
    badge: "PHỔ BIẾN NHẤT · TIẾT KIỆM 42%",
    highlight: true,
    subtitle: "Chỉ ~74.000đ/tháng · Bảo hành cập nhật 12 tháng",
    perks: [
      "Tất cả quyền lợi gói Creator Tháng, dùng xuyên suốt 365 ngày",
      "Tự động cập nhật engine yt-dlp 1 chạm khi TikTok/FB đổi thuật toán",
      "Kích hoạt song song 2 máy (PC + Laptop) · Hỗ trợ cài đặt 1-1 qua Zalo",
      "Tặng quyền truy cập mở khóa báo cáo viral trên Web AI Mở Studio",
    ],
  },
  agency: {
    id: "agency",
    appSlug: "studio-downloader:agency",
    name: "AI Mở Studio — Gói Agency Team",
    shortName: "AI Mở Studio Agency (1 tháng · 5 máy)",
    price: 399_000,
    compareAt: 599_000,
    unit: "/ tháng",
    maxDevices: 5,
    durationDays: 30,
    badge: "CHO TEAM & AGENCY",
    subtitle: "Dùng chung 5 máy · Chỉ ~79k/máy/tháng",
    perks: [
      "Kích hoạt cùng lúc tối đa 5 máy tính cho cả team Content / Ads",
      "Quét sâu hàng loạt Fanpage & kênh đối thủ, xuất CSV không giới hạn",
      "Quản lý & thu hồi thiết bị linh hoạt khi thay đổi nhân sự",
      "Ưu tiên hỗ trợ kỹ thuật & xử lý cookie riêng qua Zalo",
    ],
  },
};

export function getStudioDownloaderPlan(
  planId: string,
): StudioDownloaderPlan | null {
  if (planId in STUDIO_DOWNLOADER_PLANS) {
    return STUDIO_DOWNLOADER_PLANS[planId as StudioDownloaderPlanId];
  }
  return null;
}

export function getStudioDownloaderPlanByAppSlug(
  appSlug: string,
): StudioDownloaderPlan | null {
  return (
    Object.values(STUDIO_DOWNLOADER_PLANS).find((p) => p.appSlug === appSlug) ??
    null
  );
}

export const DEFAULT_STUDIO_DOWNLOADER_DOWNLOAD_URL =
  "https://github.com/kimvuongphat063-png/ai-mo-web/releases";

/**
 * Direct download URL for AIMoStudio_Setup_v1.3.0.exe.
 * Overridable via STUDIO_DOWNLOADER_DOWNLOAD_URL in Vercel Environment Variables.
 */
export function getStudioDownloaderDownloadUrl(): string {
  const url =
    process.env.STUDIO_DOWNLOADER_DOWNLOAD_URL?.trim() ||
    process.env.NEXT_PUBLIC_STUDIO_DOWNLOADER_DOWNLOAD_URL?.trim() ||
    "";
  return url || DEFAULT_STUDIO_DOWNLOADER_DOWNLOAD_URL;
}
