import Link from "next/link";
import {
  ArrowRight,
  Download,
  Globe,
  Monitor,
  Sparkles,
} from "lucide-react";
import { StudioBrandMark } from "@/components/studio-downloader-tool";

export function StudioDownloaderHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="studio-obsidian-shell relative overflow-hidden rounded-3xl bg-[#12100e] border border-[#f99316]/35 p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, #f99316 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left: Clean Minimal Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/45 text-[#fbbf24] text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Giao diện mới v1.3 · Web Free + Desktop Pro
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201d1a] border border-[#fff0e0]/15 text-[#b5ada4] text-xs font-bold">
                <Monitor className="w-3.5 h-3.5 text-[#f99316]" />
                6 Nền Tảng · Quét Fanpage
              </span>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#f5f2ee] leading-[1.15]">
                AI Mở Studio —{" "}
                <span className="studio-amber-text">
                  Tải Video 6 Nền Tảng &amp; Soi Fanpage Đối Thủ
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#b5ada4] leading-relaxed max-w-xl">
                Dùng thử miễn phí trên Web (tải TikTok không logo &amp; soi Top 5 viral), nâng cấp bản Desktop Pro để tải hàng loạt Douyin, RedNote, Facebook, IG, YouTube &amp; xuất Excel.
              </p>
            </div>

            {/* Compact Price Strip */}
            <div className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-[#201d1a] border border-[#f99316]/40 px-4 py-3">
              <span className="text-2xl sm:text-3xl font-black studio-amber-text">
                129.000đ
              </span>
              <span className="text-xs text-[#b5ada4] font-semibold">
                / tháng
              </span>
              <span className="text-xs font-bold text-[#fbbf24]">
                · Hoặc 890k/năm (2 máy) · Cấp Key SePay 24/7
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/studio-downloader"
                className="studio-btn-amber inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-[#f99316]/20"
              >
                <Globe className="w-4 h-4" />
                <span>Dùng thử Web Miễn Phí</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products/studio-downloader"
                className="studio-btn-surface inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <Download className="w-4 h-4 text-[#f99316]" />
                <span>Xem gói Pro &amp; Tải Desktop</span>
              </Link>
            </div>
          </div>

          {/* Right: Warm Obsidian Desktop Workbench Live Preview Mockup */}
          <div className="lg:col-span-5">
            <Link
              href="/studio-downloader"
              className="group block rounded-2xl bg-[#161412] border border-[#fff0e0]/15 hover:border-[#f99316]/50 overflow-hidden shadow-[0_24px_55px_rgba(0,0,0,0.75)] transition-colors"
            >
              {/* Mini Window Header */}
              <div className="px-3.5 py-2.5 bg-[#12100e] border-b border-[#fff0e0]/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StudioBrandMark size={20} />
                  <span className="text-xs font-semibold text-[#f5f2ee]">
                    AI Mở Studio v1.3.0
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#7e766e]">
                  Warm Obsidian · Amber
                </span>
              </div>

              {/* Mini Shell Body */}
              <div className="grid grid-cols-[96px_1fr] min-h-[210px]">
                {/* Mini Sidebar */}
                <div className="bg-[#161412] border-r border-[#fff0e0]/10 p-2 space-y-1">
                  <div className="px-1.5 text-[9px] text-[#7e766e]">Nền tảng</div>
                  {[
                    { name: "TikTok", active: true },
                    { name: "Douyin", active: false },
                    { name: "Rednote", active: false },
                    { name: "Instagram", active: false },
                    { name: "Facebook", active: false },
                    { name: "YouTube", active: false },
                  ].map((p) => (
                    <div
                      key={p.name}
                      className={`px-2 py-1 rounded text-[10px] font-medium ${
                        p.active
                          ? "bg-[#f99316]/16 text-[#f5f2ee] border-l-2 border-[#f99316]"
                          : "text-[#b5ada4]"
                      }`}
                    >
                      {p.name}
                    </div>
                  ))}
                </div>

                {/* Mini Workspace */}
                <div className="bg-[#12100e] p-3 space-y-2.5">
                  <div className="flex gap-1.5">
                    <div className="flex-1 h-7 rounded-md bg-[#201d1a] border border-[#fff0e0]/12 px-2 flex items-center text-[10px] text-[#7e766e] truncate">
                      Dán link video, kênh hoặc Fanpage...
                    </div>
                    <div className="h-7 px-2.5 rounded-md bg-[#f99316] text-[#141210] text-[10px] font-bold flex items-center">
                      Phân tích
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-[#201d1a] border border-[#fff0e0]/10 p-2.5 space-y-1">
                      <div className="text-[10px] font-semibold text-[#f99316]">
                        Tải không logo
                      </div>
                      <div className="text-[10px] text-[#b5ada4]">
                        HD 1080p · Direct CDN
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#201d1a] border border-[#fff0e0]/10 p-2.5 space-y-1">
                      <div className="text-[10px] font-semibold text-[#4ade80]">
                        Soi Viral Đối Thủ
                      </div>
                      <div className="text-[10px] text-[#b5ada4]">
                        Xuất CSV · 100+ bài
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#201d1a] border border-[#fff0e0]/10 p-2.5 flex items-center justify-between text-[10px]">
                    <span className="text-[#b5ada4]">
                      ● Sẵn sàng · AI Dubbing tích hợp
                    </span>
                    <span className="text-[#f99316] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Mở ngay →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
