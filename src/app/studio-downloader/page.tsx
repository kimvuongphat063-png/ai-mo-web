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
import { StudioDownloaderTool } from "@/components/studio-downloader-tool";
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
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#101420] border border-cyan-400/35 p-6 sm:p-9 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 voicestudio-cyan-text text-xs font-extrabold uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              AI Mở Studio · Bản Web Phễu Miễn Phí
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
              Dùng ngay trên điện thoại &amp; MacBook
            </span>
          </div>

          <Link
            href="/products/studio-downloader"
            className="text-xs font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1"
          >
            Nâng cấp bản Desktop Pro (6 nền tảng) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15]">
          Tải Video Không Logo &amp;{" "}
          <span className="voicestudio-cyan-text">
            Soi Top Viral Kênh Đối Thủ
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Dán link video TikTok để tải HD không logo miễn phí trực tiếp từ CDN, hoặc gõ{" "}
          <code className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono text-xs">
            @username
          </code>{" "}
          để xem ngay <strong className="text-white">Top 5 video viral nhất</strong> của đối thủ.
          Mở khóa toàn bộ danh sách &amp; Xuất Excel bằng Ví Credit hoặc dùng chung Key{" "}
          <strong className="text-white">AI Mở Studio Pro</strong>.
        </p>
      </section>

      {/* Universal Credit Wallet Bar */}
      <CreditWalletBar returnPath="/studio-downloader" />

      {/* Core Workbench */}
      <StudioDownloaderTool
        defaultPlatform={defaultPlatform}
        initialQuery={initialQuery}
      />

      {/* Hybrid Comparison: Web Free vs Desktop Pro */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-[#101420] border border-white/10 p-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-cyan-300">
            <TrendingUp className="w-4 h-4" />
            <span>Bản Web (Miễn phí + Ví Credit)</span>
          </div>
          <h2 className="text-xl font-black text-white">
            Dùng nhanh 1 chạm mọi lúc mọi nơi
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[
              "Tải lẻ video TikTok HD không logo & nhạc MP3 miễn phí ngay trên điện thoại",
              "Soi Top 5 video viral nhất của bất kỳ kênh TikTok nào không cần đăng nhập",
              "Mở khóa toàn bộ 33 video gần nhất + Xuất Excel (.csv) chỉ 5 Credits (tặng sẵn 7 Credits khi đăng nhập)",
              "Tạo link báo cáo Top Viral công khai gửi cho sếp / khách hàng",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-[#101420] border border-emerald-400/45 p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-emerald-300">
              <Monitor className="w-4 h-4" />
              <span>Bản Desktop Pro (Windows · Từ 129k/tháng)</span>
            </div>
            <h2 className="text-xl font-black text-white">
              Cày hàng trăm video &amp; Quét sâu Fanpage 6 nền tảng
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                "Hỗ trợ đủ 6 nền tảng: TikTok, Douyin, RedNote (Xiaohongshu), Facebook, Instagram, YouTube",
                "Quét 100+ bài đăng, Reels & chỉ số tương tác Fanpage đối thủ bằng Cookie máy bạn (không lo chặn IP)",
                "Tải hàng loạt toàn bộ kênh không giới hạn dung lượng, kèm dịch & lồng tiếng AI Dubbing",
                "Key bản quyền dùng song song cho cả Desktop App và mở khóa miễn phí trên Web",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2">
            <Link
              href="/products/studio-downloader"
              className="voicestudio-btn-cyan w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-sm shadow-lg shadow-cyan-400/20"
            >
              <Download className="w-4 h-4" />
              <span>Xem 3 gói Pro &amp; Nhận Key tự động 24/7</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SEO Hub Links */}
      <section className="rounded-2xl bg-[#101420] border border-white/10 p-5 space-y-3">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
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
              className="rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400/40 p-4 space-y-1 transition-all"
            >
              <div className="text-sm font-bold text-white">{card.title}</div>
              <div className="text-xs text-slate-400">{card.sub}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
