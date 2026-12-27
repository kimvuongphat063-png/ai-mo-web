import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import {
  Calculator,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Cpu,
  Eraser,
  FileCode2,
  HardDrive,
  HelpCircle,
  Maximize2,
  ShieldOff,
  Stethoscope,
  Wallet,
  WifiOff,
} from "lucide-react";
import { HTML_APPS } from "@/lib/apps-data";
import { getAppManifest } from "@/lib/apps-manifest";
import { getSession } from "@/lib/auth";
import { getServerLocale } from "@/lib/i18n-server";
import { AppDownloadButton } from "@/components/app-download-button";
import { CreditWalletBar } from "@/components/credit-wallet-bar";
import type { Metadata } from "next";

const LEGACY_APP_REDIRECTS: Record<string, string> = {
  "dinh-gia-ban-combo": "/apps/gia-ban-khuyen-mai",
  "tinh-loi-nhuan-don-hang": "/apps/lai-that-tung-don",
};

const QUICK_SWITCHER_APPS = [
  {
    slug: "xoa-logo-anh-video",
    shortTitle: "Xóa Logo Ảnh/Video",
    sub: "AI Inpaint & MP4",
    icon: Eraser,
  },
  {
    slug: "xoa-nhan-ai-anh",
    shortTitle: "Xóa nhãn AI",
    sub: "Gỡ C2PA, nén ảnh",
    icon: ShieldOff,
  },
  {
    slug: "lai-that-tung-don",
    shortTitle: "Tính lãi thật",
    sub: "Shopee, TikTok, Ads",
    icon: Calculator,
  },
  {
    slug: "finance360-pro",
    shortTitle: "Finance360 Pro",
    sub: "Tài chính & dòng tiền",
    icon: Wallet,
  },
  {
    slug: "ky-luat-21-ngay-habit-streak",
    shortTitle: "Kỷ luật 21 ngày",
    sub: "Kế hoạch & Streak",
    icon: CalendarCheck,
  },
  {
    slug: "bac-si-camp-fmp",
    shortTitle: "Bác Sĩ Camp",
    sub: "Hòa vốn & Ads FMP",
    icon: Stethoscope,
  },
] as const;

export function generateStaticParams() {
  return HTML_APPS.map((app) => ({
    slug: app.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (LEGACY_APP_REDIRECTS[slug]) {
    permanentRedirect(LEGACY_APP_REDIRECTS[slug]);
  }
  const app = HTML_APPS.find((a) => a.slug === slug);
  if (!app) return { title: "Không tìm thấy ứng dụng" };

  return {
    title: `${app.title} — App HTML Miễn Phí Chạy Offline`,
    description: `${app.summary} Sử dụng trực tiếp trên web hoặc tải file HTML về máy dùng offline 100% không cần mạng.`,
    alternates: {
      canonical: `https://heyaimo.com/apps/${app.slug}`,
    },
  };
}

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (LEGACY_APP_REDIRECTS[slug]) {
    permanentRedirect(LEGACY_APP_REDIRECTS[slug]);
  }
  const app = HTML_APPS.find((a) => a.slug === slug);
  if (!app) notFound();

  const [session, locale] = await Promise.all([getSession(), getServerLocale()]);
  const isEn = locale === "en";
  const manifest = getAppManifest(app);
  const otherApps = HTML_APPS.filter((a) => a.slug !== slug).slice(0, 3);
  const playUrl = `/html-apps/${app.fileName}${isEn ? "?lang=en" : ""}`;
  const isCompactTool =
    app.slug === "xoa-nhan-ai-anh" || app.slug === "xoa-logo-anh-video";
  const isCreditWebTool = app.slug === "xoa-logo-anh-video";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: app.title,
        url: `https://heyaimo.com/apps/${app.slug}`,
        description: app.description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (Web Browser / Offline HTML)",
        inLanguage: isEn ? "en" : "vi",
        offers: {
          "@type": "Offer",
          price: app.coffeePrice ? String(app.coffeePrice) : "0",
          priceCurrency: "VND",
        },
        featureList: app.highlights,
        publisher: {
          "@type": "Organization",
          name: "AI Mở Studio",
          url: "https://heyaimo.com",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: "https://heyaimo.com" },
          { "@type": "ListItem", position: 2, name: "Kho App Offline", item: "https://heyaimo.com/apps" },
          { "@type": "ListItem", position: 3, name: app.title, item: `https://heyaimo.com/apps/${app.slug}` },
        ],
      },
      ...(app.slug === "xoa-nhan-ai-anh"
        ? [
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Xóa nhãn AI có làm mờ hay giảm chất lượng ảnh không?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Không. Với JPG, PNG và WebP ở chế độ mặc định, công cụ cắt metadata C2PA, IPTC, XMP, EXIF ở mức byte nhị phân và giữ nguyên 100% điểm ảnh gốc.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Ảnh có bị gửi lên máy chủ không?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Không. Toàn bộ quá trình tách metadata, nén ảnh và tạo file ZIP chạy 100% bằng JavaScript trên trình duyệt của bạn, hoạt động cả khi tắt mạng.",
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── BREADCRUMB ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 text-xs text-slate-400 font-medium">
        <div className="flex items-center gap-2 min-w-0">
          <Link href="/" className="hover:text-white transition-colors shrink-0">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/apps" className="hover:text-white transition-colors shrink-0">
            App miễn phí
          </Link>
          <span>/</span>
          <span className="text-white font-semibold truncate">{app.title}</span>
        </div>
        <Link
          href="/apps"
          className="text-xs font-semibold text-slate-300 hover:text-white transition-colors shrink-0"
        >
          Tất cả {HTML_APPS.length} app →
        </Link>
      </div>

      {/* ── QUICK TOOL SWITCHER (6 COMPACT FEATURED APPS) ──────────────── */}
      <nav aria-label="Công cụ tiêu biểu" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {QUICK_SWITCHER_APPS.map((item) => {
          const Icon = item.icon;
          const active = item.slug === app.slug;
          return (
            <Link
              key={item.slug}
              href={`/apps/${item.slug}`}
              className={`group rounded-xl p-3 border flex items-center gap-2.5 transition-colors ${
                active
                  ? "bg-[#155EEF] border-[#155EEF] text-white"
                  : "bg-[#121826] border-white/10 hover:border-white/25 text-white"
              }`}
              style={active ? { backgroundColor: "#155EEF", color: "#ffffff" } : undefined}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? "bg-white/15 text-white" : "bg-white/[0.06] text-slate-300"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.6} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-xs font-semibold truncate leading-tight"
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {item.shortTitle}
                </div>
                <div
                  className={`text-[11px] truncate mt-0.5 ${
                    active ? "text-blue-100" : "text-slate-400"
                  }`}
                  style={active ? { color: "rgba(255,255,255,0.82)" } : undefined}
                >
                  {item.sub}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* ── COMPACT TOOL HEADER (ABOVE THE FOLD) ───────────────────────── */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            {app.title}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {app.summary}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
            <span className="px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-slate-200 font-medium">
              {isCreditWebTool
                ? "Free 5 ảnh + 1 video/ngày · Tặng 7 Credit"
                : app.coffeePrice
                  ? `Dùng thử Free · Tải ${app.coffeePrice.toLocaleString("vi-VN")}đ`
                  : "Miễn phí"}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-slate-200 font-medium">
              Không quảng cáo
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-slate-300 font-mono">
              {isCreditWebTool
                ? "Web Tool · Xử lý trên máy bạn"
                : `${manifest.fileSizeFormatted} · 100% Offline`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isCreditWebTool && (
            <AppDownloadButton
              slug={app.slug}
              title={app.title}
              fileName={app.fileName}
              fileSizeFormatted={manifest.fileSizeFormatted}
              coffeePrice={app.coffeePrice}
              isLoggedIn={Boolean(session)}
            />
          )}
          <a
            href={playUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Mở toàn màn hình tab mới"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-[#121826] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Toàn màn hình</span>
          </a>
        </div>
      </section>

      {isCreditWebTool && <CreditWalletBar returnPath={`/apps/${app.slug}`} />}

      {/* ── LIVE INTERACTIVE APP (PRIMARY FOCUS) ───────────────────────── */}
      <section className="rounded-2xl bg-[#121826] border border-white/10 overflow-hidden shadow-sm">
        <iframe
          src={playUrl}
          title={app.title}
          className={`w-full border-0 block ${
            isCompactTool ? "h-[450px] sm:h-[430px]" : "h-[640px] sm:h-[740px]"
          }`}
          sandbox="allow-scripts allow-forms allow-downloads allow-modals allow-same-origin"
        />
      </section>

      {/* ── CONCISE TECHNICAL SPECS & DETAILS (BELOW THE TOOL) ─────────── */}
      <section className="rounded-2xl bg-[#121826] border border-white/10 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Dung lượng</span>
            </div>
            <p className="font-mono font-semibold text-white">{manifest.fileSizeFormatted}</p>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Mạng kết nối</span>
            </div>
            <p className="font-semibold text-emerald-400">100% Offline</p>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
              <HardDrive className="w-3.5 h-3.5" />
              <span>Lưu trữ</span>
            </div>
            <p className="font-semibold text-white">Cục bộ trình duyệt</p>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
              <Cpu className="w-3.5 h-3.5" />
              <span>Động cơ</span>
            </div>
            <p className="font-semibold text-white truncate" title={app.engineSpec}>
              {app.engineSpec || "Thuật toán độc lập"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <span className="font-semibold text-white block text-xs">Phù hợp nhất cho</span>
            <p className="text-slate-300 leading-relaxed">{app.suitableFor}</p>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <span className="font-semibold text-white block text-xs">Tính năng chính</span>
            <ul className="text-slate-300 space-y-1">
              {app.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── USAGE GUIDE & FAQ ──────────────────────────────────────────── */}
      <section className="rounded-2xl bg-[#121826] border border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-slate-400" />
          <span>Hướng dẫn &amp; Câu hỏi thường gặp</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-300">
          {isCompactTool ? (
            <>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Xóa nhãn AI có làm mờ ảnh không?
                </h3>
                <p className="leading-relaxed">
                  Không. Ở chế độ mặc định, công cụ cắt metadata C2PA, IPTC, XMP, EXIF ở mức byte nhị phân cho JPG, PNG và WebP — giữ nguyên 100% điểm ảnh gốc.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Ảnh có bị gửi lên máy chủ không?
                </h3>
                <p className="leading-relaxed">
                  Không. Toàn bộ xử lý ảnh và tạo file ZIP chạy bằng JavaScript ngay trên trình duyệt của bạn. Bạn có thể ngắt mạng sau khi mở trang và vẫn dùng bình thường.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Giới hạn cần biết
                </h3>
                <p className="leading-relaxed">
                  Công cụ chỉ gỡ metadata kỹ thuật (C2PA, XMP, IPTC, EXIF, prompt PNG) — không xóa logo góc nhìn thấy bằng mắt và không gỡ được thủy vân ẩn cấp điểm ảnh như Google SynthID.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Làm thế nào để dùng khi không có mạng?
                </h3>
                <p className="leading-relaxed">
                  Nhấn nút <strong className="text-white">Tải file</strong> ở trên. File tải về là một trang HTML độc lập, chỉ cần mở bằng Chrome, Safari hoặc Edge để dùng ngay không cần internet.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Dữ liệu được lưu ở đâu?
                </h3>
                <p className="leading-relaxed">
                  Toàn bộ dữ liệu lưu trực tiếp trong bộ nhớ cục bộ của trình duyệt trên máy bạn. AI MỞ không lưu trữ và không bao giờ đọc được dữ liệu này.
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-white text-sm">
                  Chuyển dữ liệu sang máy khác thế nào?
                </h3>
                <p className="leading-relaxed">
                  Dùng nút <strong className="text-white">Sao lưu JSON</strong> trong ứng dụng để xuất file, sau đó sang máy mới bấm <strong className="text-white">Khôi phục</strong> để nạp lại toàn bộ.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── OTHER APPS RECOMMENDATION ──────────────────────────────────── */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            Các ứng dụng hữu ích khác
          </h2>
          <Link href="/apps" className="text-xs font-semibold text-slate-300 hover:text-white">
            Xem tất cả {HTML_APPS.length} công cụ →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {otherApps.map((oa) => (
            <Link
              key={oa.slug}
              href={`/apps/${oa.slug}`}
              className="p-4 rounded-xl bg-[#121826] border border-white/10 hover:border-white/25 transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-medium text-slate-400">
                  {oa.suiteLabel}
                </span>
                <h3 className="text-sm font-semibold text-white mt-1 line-clamp-1">
                  {oa.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {oa.summary}
                </p>
              </div>
              <span className="text-xs font-medium text-slate-200 mt-3 block">
                Mở công cụ →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
