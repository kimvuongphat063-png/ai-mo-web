import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Monitor,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CreditWalletBar } from "@/components/credit-wallet-bar";
import {
  StudioBrandMark,
  StudioDownloaderTool,
} from "@/components/studio-downloader-tool";
import type { DetectedPlatform } from "@/app/api/studio-downloader/resolve/route";

export const metadata: Metadata = {
  title:
    "AI Mở Studio Web — Tải Video TikTok Không Logo & Soi Top Viral Kênh Đối Thủ | AI MỞ",
  description:
    "Công cụ tải video TikTok HD không logo miễn phí và quét Top video viral nhất của bất kỳ kênh đối thủ nào ngay trên trình duyệt. Hỗ trợ mở khóa xuất Excel (.csv) và tải hàng loạt 6 nền tảng (TikTok, Douyin, RedNote, Facebook, Instagram, YouTube) với AI Mở Studio Desktop.",
  alternates: {
    canonical: "https://www.heyaimo.com/studio-downloader",
  },
};

const VALID_TABS: DetectedPlatform[] = [
  "tiktok",
  "douyin",
  "rednote",
  "facebook",
  "instagram",
  "youtube",
];

export default async function StudioDownloaderWebPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const initialQuery = typeof params.q === "string" ? params.q.trim() : "";
  const rawTab = typeof params.tab === "string" ? params.tab.toLowerCase() : "";
  const defaultPlatform: DetectedPlatform = VALID_TABS.includes(
    rawTab as DetectedPlatform,
  )
    ? (rawTab as DetectedPlatform)
    : "tiktok";

  return (
    <main
      id="main-content"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-10"
    >
      {/* Hero Banner (Warm Obsidian & Amber) */}
      <section className="studio-obsidian-shell rounded-3xl bg-[#12100e] border border-[#f99316]/35 p-6 sm:p-9 space-y-4 shadow-[0_20px_55px_rgba(0,0,0,0.38)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StudioBrandMark size={28} />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/45 text-[#fbbf24] text-xs font-extrabold uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              AI Mở Studio v1.3 · Web Workbench
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201d1a] border border-[#fff0e0]/15 text-[#b5ada4] text-xs font-semibold">
              Dùng ngay trên điện thoại &amp; MacBook
            </span>
          </div>

          <Link
            href="/products/studio-downloader"
            className="text-xs font-bold text-[#f99316] hover:text-[#ffaa33] inline-flex items-center gap-1"
          >
            Nâng cấp bản Desktop Pro (6 nền tảng) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#f5f2ee] leading-[1.15]">
          Tải Video Không Logo &amp;{" "}
          <span className="studio-amber-text">
            Soi Top Viral Kênh Đối Thủ
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[#b5ada4] leading-relaxed max-w-3xl">
          Dán link video TikTok để tải HD không logo miễn phí trực tiếp từ CDN, hoặc gõ{" "}
          <code className="px-1.5 py-0.5 rounded bg-[#201d1a] border border-[#fff0e0]/12 text-[#fbbf24] font-mono text-xs">
            @username
          </code>{" "}
          để xem ngay <strong className="text-[#f5f2ee]">Top 5 video viral nhất</strong> của đối thủ.
          Mở khóa toàn bộ danh sách &amp; Xuất Excel bằng Ví Credit hoặc dùng chung Key{" "}
          <strong className="text-[#f5f2ee]">AI Mở Studio Pro</strong>.
        </p>
      </section>

      {/* Universal Credit Wallet Bar */}
      <CreditWalletBar returnPath="/studio-downloader" />

      {/* Core Workbench (Warm Obsidian & Amber Shell) */}
      <StudioDownloaderTool
        defaultPlatform={defaultPlatform}
        initialQuery={initialQuery}
      />

      {/* Hybrid Comparison: Web Free vs Desktop Pro */}
      <section className="studio-obsidian-shell grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#161412] border border-[#fff0e0]/12 p-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#fbbf24]">
            <TrendingUp className="w-4 h-4" />
            <span>Bản Web (Miễn phí + Ví Credit)</span>
          </div>
          <h2 className="text-xl font-black text-[#f5f2ee]">
            Dùng nhanh 1 chạm mọi lúc mọi nơi
          </h2>
          <ul className="space-y-2.5 text-sm text-[#b5ada4]">
            {[
              "Tải lẻ video TikTok HD không logo & nhạc MP3 miễn phí ngay trên điện thoại",
              "Soi Top 5 video viral nhất của bất kỳ kênh TikTok nào không cần đăng nhập",
              "Mở khóa toàn bộ 33 video gần nhất + Xuất Excel (.csv) chỉ 5 Credits (tặng sẵn 7 Credits khi đăng nhập)",
              "Tạo link báo cáo Top Viral công khai gửi cho sếp / khách hàng",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#f99316] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-[#161412] border border-[#f99316]/45 p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#f99316]">
              <Monitor className="w-4 h-4" />
              <span>Bản Desktop Pro (Windows · Từ 129k/tháng)</span>
            </div>
            <h2 className="text-xl font-black text-[#f5f2ee]">
              Cày hàng trăm video &amp; Quét sâu Fanpage 6 nền tảng
            </h2>
            <ul className="space-y-2.5 text-sm text-[#b5ada4]">
              {[
                "Hỗ trợ đủ 6 nền tảng: TikTok, Douyin, RedNote (Xiaohongshu), Facebook, Instagram, YouTube",
                "Quét 100+ bài đăng, Reels & chỉ số tương tác Fanpage đối thủ bằng Cookie máy bạn (0đ Proxy)",
                "Tải hàng loạt toàn bộ kênh không giới hạn dung lượng, kèm dịch & lồng tiếng AI Dubbing",
                "Key bản quyền dùng song song cho cả Desktop App và mở khóa miễn phí trên Web",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2">
            <Link
              href="/products/studio-downloader"
              className="studio-btn-amber w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-sm shadow-lg shadow-[#f99316]/20"
            >
              <Download className="w-4 h-4" />
              <span>Xem 3 gói Pro &amp; Nhận Key tự động 24/7</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SEO Hub Links */}
      <section className="rounded-2xl bg-[#161412] border border-[#fff0e0]/12 p-5 space-y-3">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#7e766e]">
          Trang công cụ chuyên biệt theo từng nền tảng
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              href: "/tai-toan-bo-video-kenh-tiktok",
              title: "Tải toàn bộ video kênh TikTok",
              sub: "Soi Top viral + xuất Excel",
            },
            {
              href: "/tai-video-douyin-khong-logo",
              title: "Tải video Douyin không logo",
              sub: "Hỗ trợ link ngắn v.douyin.com",
            },
            {
              href: "/tai-video-rednote-xiaohongshu",
              title: "Tải video RedNote / Xiaohongshu",
              sub: "Tải video & bộ ảnh gốc không mờ",
            },
            {
              href: "/quet-bai-dang-fanpage-doi-thu",
              title: "Quét bài đăng Fanpage đối thủ",
              sub: "Lọc bài tương tác cao + xuất CSV",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-xl bg-[#201d1a] hover:bg-[#292521] border border-[#fff0e0]/10 hover:border-[#f99316]/45 p-4 space-y-1 transition-all"
            >
              <div className="text-sm font-bold text-[#f5f2ee]">{card.title}</div>
              <div className="text-xs text-[#7e766e]">{card.sub}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
