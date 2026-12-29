import Link from "next/link";
import {
  ArrowRight,
  Download,
  Globe,
  Layers,
  Monitor,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export function StudioDownloaderHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#101420] border border-emerald-400/40 p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, #34d399 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left: Clean Minimal Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Hybrid Web Free + Desktop Pro
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 voicestudio-cyan-text text-xs font-bold">
                <Monitor className="w-3.5 h-3.5" />
                6 Nền Tảng · Quét Fanpage
              </span>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.15]">
                AI Mở Studio —{" "}
                <span className="text-emerald-300">
                  Tải Video 6 Nền Tảng &amp; Soi Fanpage Đối Thủ
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Dùng thử miễn phí trên Web (tải TikTok không logo &amp; soi Top 5 viral), nâng cấp bản Desktop Pro để tải hàng loạt cả kênh Douyin, RedNote, Facebook, IG, YouTube &amp; xuất Excel.
              </p>
            </div>

            {/* Compact Price Strip */}
            <div className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-emerald-500/10 border border-emerald-400/45 px-4 py-3">
              <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                129.000đ
              </span>
              <span className="text-xs text-slate-300 font-semibold">
                / tháng
              </span>
              <span className="text-xs font-bold voicestudio-cyan-text">
                · Hoặc 890k/năm (2 máy) · Cấp Key tự động 24/7
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/studio-downloader"
                className="voicestudio-btn-cyan inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-cyan-400/20"
              >
                <Globe className="w-4 h-4" />
                <span>Dùng thử Web Miễn Phí</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products/studio-downloader"
                className="voicestudio-btn-emerald inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Xem gói Pro &amp; Tải Desktop</span>
              </Link>
            </div>
          </div>

          {/* Right: Clean Feature Visual Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              {
                icon: Download,
                title: "6 Nền Tảng",
                sub: "TikTok · Douyin · RedNote · FB · IG · YT",
                color: "text-cyan-300",
              },
              {
                icon: TrendingUp,
                title: "Soi Viral Đối Thủ",
                sub: "Xếp hạng tương tác · Xuất Excel (.csv)",
                color: "text-emerald-300",
              },
              {
                icon: Layers,
                title: "Tải Hàng Loạt",
                sub: "Quét cả kênh / Fanpage không giới hạn",
                color: "text-amber-300",
              },
              {
                icon: Sparkles,
                title: "AI Dubbing",
                sub: "Dịch phụ đề & lồng tiếng tự động",
                color: "text-violet-300",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2"
              >
                <card.icon className={`w-5 h-5 ${card.color}`} />
                <div className="text-sm font-black text-white">{card.title}</div>
                <div className="text-[11px] text-slate-400 leading-relaxed">
                  {card.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
