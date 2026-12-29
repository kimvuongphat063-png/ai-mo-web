import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Globe,
  Monitor,
  Sparkles,
} from "lucide-react";
import { CreditWalletBar } from "@/components/credit-wallet-bar";
import {
  StudioBrandMark,
  StudioDownloaderTool,
} from "@/components/studio-downloader-tool";
import type { DetectedPlatform } from "@/app/api/studio-downloader/resolve/route";

export interface StudioSeoConfig {
  slug: string;
  platform: DetectedPlatform;
  eyebrow: string;
  h1: string;
  highlight: string;
  subtitle: string;
  steps: { title: string; desc: string }[];
  benefits: string[];
  faqs: { q: string; a: string }[];
}

const RELATED_SEO_LINKS = [
  {
    href: "/tai-toan-bo-video-kenh-tiktok",
    label: "Tải toàn bộ video kênh TikTok",
  },
  {
    href: "/tai-video-douyin-khong-logo",
    label: "Tải video Douyin không logo",
  },
  {
    href: "/tai-video-rednote-xiaohongshu",
    label: "Tải video RedNote / Xiaohongshu",
  },
  {
    href: "/quet-bai-dang-fanpage-doi-thu",
    label: "Quét bài đăng Fanpage đối thủ",
  },
];

export function StudioSeoLanding({ config }: { config: StudioSeoConfig }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${config.h1} ${config.highlight} — AI Mở Studio`,
    url: `https://www.heyaimo.com/${config.slug}`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "VND",
    },
  };

  return (
    <main
      id="main-content"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Header (Warm Obsidian & Amber) */}
      <section className="studio-obsidian-shell rounded-3xl bg-[#12100e] border border-[#f99316]/35 p-6 sm:p-9 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.38)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <StudioBrandMark size={28} />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/45 text-[#fbbf24] text-xs font-extrabold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              {config.eyebrow}
            </span>
          </div>
          <Link
            href="/products/studio-downloader"
            className="text-xs font-bold text-[#f99316] hover:text-[#ffaa33] inline-flex items-center gap-1"
          >
            Xem gói Desktop Pro (từ 129k/tháng) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#f5f2ee] leading-[1.15]">
          {config.h1}{" "}
          <span className="studio-amber-text">{config.highlight}</span>
        </h1>

        <p className="text-sm sm:text-base text-[#b5ada4] leading-relaxed max-w-3xl">
          {config.subtitle}
        </p>
      </section>

      {/* Universal Credit Wallet Bar */}
      <CreditWalletBar returnPath={`/${config.slug}`} />

      {/* Embedded Warm Obsidian Interactive Workbench */}
      <StudioDownloaderTool defaultPlatform={config.platform} />

      {/* How-To Steps */}
      <section className="studio-obsidian-shell grid grid-cols-1 md:grid-cols-3 gap-4">
        {config.steps.map((step, i) => (
          <div
            key={step.title}
            className="rounded-2xl bg-[#161412] border border-[#fff0e0]/12 p-5 space-y-2.5"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#f99316]/16 border border-[#f99316]/40 text-[#f99316] text-xs font-black font-mono">
              0{i + 1}
            </span>
            <h2 className="text-base font-black text-[#f5f2ee]">{step.title}</h2>
            <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
              {step.desc}
            </p>
          </div>
        ))}
      </section>

      {/* Hybrid Upgrade Banner */}
      <section className="studio-obsidian-shell rounded-3xl bg-[#161412] border border-[#f99316]/40 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#f99316]">
            <Monitor className="w-4 h-4" />
            <span>Mở khóa toàn bộ sức mạnh trên AI Mở Studio Desktop</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#f5f2ee]">
            Tải hàng trăm video &amp; Quét sâu 100+ bài đối thủ không lo chặn IP
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {config.benefits.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2 text-xs sm:text-sm text-[#b5ada4]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#f99316] shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <Link
            href="/products/studio-downloader"
            className="studio-btn-amber inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm shadow-lg shadow-[#f99316]/20"
          >
            <Download className="w-4 h-4" />
            <span>Mua bản Pro từ 129k/tháng</span>
          </Link>
          <Link
            href="/studio-downloader"
            className="studio-btn-surface inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border font-bold text-xs"
          >
            <Globe className="w-4 h-4 text-[#f99316]" />
            <span>Mở trang công cụ tổng hợp</span>
          </Link>
        </div>
      </section>

      {/* FAQs */}
      <section className="studio-obsidian-shell rounded-3xl bg-[#161412] border border-[#fff0e0]/12 p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-black text-[#f5f2ee]">Câu hỏi thường gặp</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {config.faqs.map((f) => (
            <div
              key={f.q}
              className="rounded-2xl bg-[#201d1a] border border-[#fff0e0]/10 p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#f5f2ee]">{f.q}</h3>
              <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal SEO Cluster Links */}
      <section className="rounded-2xl bg-[#161412] border border-[#fff0e0]/12 p-5 space-y-3">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#7e766e]">
          Bộ công cụ tải video &amp; phân tích đối thủ trên AI Mở Studio
        </div>
        <div className="flex flex-wrap gap-2">
          {RELATED_SEO_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                item.href === `/${config.slug}`
                  ? "bg-[#f99316]/16 border-[#f99316] text-[#fbbf24]"
                  : "bg-[#201d1a] border-[#fff0e0]/10 text-[#b5ada4] hover:text-[#f5f2ee] hover:border-[#fff0e0]/25"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
