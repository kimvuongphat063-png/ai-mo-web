import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Layers,
  MessageCircle,
  Mic,
  Phone,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";
import { StudioDownloaderCheckoutButton } from "@/components/studio-downloader-checkout";
import { StudioBrandMark } from "@/components/studio-downloader-tool";
import {
  STUDIO_DOWNLOADER_PLANS,
  getStudioDownloaderDownloadUrl,
  type StudioDownloaderPlanId,
} from "@/lib/studio-downloader-plans";

export const metadata: Metadata = {
  title:
    "AI Mở Studio — Tải Video 6 Nền Tảng, Quét Fanpage Đối Thủ & AI Dubbing | AI MỞ",
  description:
    "Phần mềm tải video không logo hàng loạt từ TikTok, Douyin, RedNote, Facebook, Instagram, YouTube; quét bài đăng & chỉ số tương tác Fanpage đối thủ xuất Excel (.csv) và dịch lồng tiếng AI. Thanh toán VietQR SePay cấp Key tự động 24/7.",
  alternates: {
    canonical: "https://www.heyaimo.com/products/studio-downloader",
  },
};

const FEATURES = [
  {
    icon: Download,
    title: "Tải video không logo 6 nền tảng",
    desc: "Hỗ trợ trọn bộ TikTok, Douyin (Trung Quốc), RedNote (Xiaohongshu), Facebook Reels/Video, Instagram và YouTube HD/4K chỉ trong 1 giao diện duy nhất.",
  },
  {
    icon: BarChart3,
    title: "Quét Fanpage & Kênh đối thủ",
    desc: "Nhập link Fanpage Facebook hoặc kênh TikTok/Douyin/IG đối thủ để quét hàng trăm bài đăng, sắp xếp theo lượt xem, lượt thích, bình luận & chia sẻ.",
  },
  {
    icon: FileSpreadsheet,
    title: "Xuất báo cáo Excel (.csv) 1 chạm",
    desc: "Xuất toàn bộ bảng tiêu đề, caption, hashtag, chỉ số tương tác và đường dẫn video gốc ra file CSV mở thẳng bằng Excel/Google Sheets cho team Content.",
  },
  {
    icon: Mic,
    title: "Tích hợp AI Dubbing tự động",
    desc: "Tách lời bằng Faster-Whisper, dịch sang tiếng Việt và lồng tiếng tự động ngay trên máy để nhanh chóng tạo video review, tin tức & Affiliate.",
  },
  {
    icon: Layers,
    title: "Chạy bằng IP & Cookie máy bạn (0đ Proxy)",
    desc: "Quản lý Cookie mã hóa DPAPI theo từng nền tảng ngay trên Windows, không đi qua server trung gian nên không bị chặn IP hàng loạt và không tốn phí Proxy.",
  },
  {
    icon: KeyRound,
    title: "Bản quyền Cloud Ed25519 + Dùng chung Web",
    desc: "Quét QR SePay nhận Key tự động trong 3–10 giây, chạy offline 7 ngày, tự gỡ máy khi đổi PC và dùng chính Key đó mở khóa báo cáo viral trên Web.",
  },
];

const FAQS = [
  {
    q: "Tôi dùng MacBook hoặc điện thoại thì có dùng được không?",
    a: "Có! Bản Web Phễu tại heyaimo.com/studio-downloader chạy trực tiếp trên điện thoại và MacBook để tải TikTok không logo & soi Top viral. Bản Desktop Pro (.exe) chạy trên Windows 10/11 để tải hàng loạt 6 nền tảng & quét sâu Fanpage.",
  },
  {
    q: "Tại sao phần mềm cần chạy Desktop khi quét Fanpage Facebook, Douyin, RedNote?",
    a: "Facebook, Douyin và RedNote chặn rất gắt IP máy chủ Cloud. Khi chạy trên máy tính của bạn với Cookie mã hóa nội bộ, app hoạt động ổn định, tốc độ tối đa và không phát sinh bất kỳ chi phí Proxy hàng tháng nào.",
  },
  {
    q: "Thanh toán xong bao lâu tôi nhận được Key kích hoạt?",
    a: "Chỉ 3–10 giây! Sau khi quét mã VietQR SePay đúng nội dung, hệ thống tự động hiển thị Mã License Key (SD-XXXX-XXXX-XXXX-XXXX) kèm nút tải bộ cài ngay trên màn hình.",
  },
  {
    q: "Nếu TikTok hoặc YouTube cập nhật thuật toán thì phần mềm có bị lỗi không?",
    a: "AI Mở Studio có sẵn tính năng tự động cập nhật lõi tải yt-dlp chỉ bằng 1 nút bấm ngay trên sidebar mà không cần chờ cài lại bản mới.",
  },
  {
    q: "Key bản quyền có dùng được trên nhiều máy không?",
    a: "Gói Creator Tháng và Creator Năm hỗ trợ song song 2 máy (PC + Laptop). Gói Agency Team hỗ trợ 5 máy. Bạn có thể bấm Gỡ key trong app để chuyển sang máy mới bất kỳ lúc nào.",
  },
];

const PLAN_ORDER: StudioDownloaderPlanId[] = ["monthly", "yearly", "agency"];

export default function StudioDownloaderProductPage() {
  const downloadUrl = getStudioDownloaderDownloadUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "AI Mở Studio — Tải Video 6 Nền Tảng & Quét Fanpage Đối Thủ",
    operatingSystem: "Windows 10, Windows 11, Web",
    applicationCategory: "MultimediaApplication",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "VND",
      lowPrice: "129000",
      highPrice: "890000",
      offerCount: "3",
    },
    publisher: {
      "@type": "Organization",
      name: "AI MỞ Studio",
      url: "https://www.heyaimo.com",
    },
  };

  return (
    <main
      id="main-content"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12 sm:space-y-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 text-xs font-semibold">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Kho Sản phẩm số</span>
        </Link>
        <span className="text-slate-400 font-mono">
          AI MỞ STUDIO v1.3 · WARM OBSIDIAN WORKBENCH
        </span>
      </div>

      {/* ── SECTION 1: HERO (Warm Obsidian & Amber) ────────────────────── */}
      <section className="studio-obsidian-shell relative overflow-hidden rounded-3xl bg-[#12100e] border border-[#f99316]/40 p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, #f99316 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full opacity-15 blur-3xl"
          style={{
            background: "radial-gradient(circle, #fbbf24 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StudioBrandMark size={30} />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/45 text-[#fbbf24] text-xs font-extrabold uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                Giao diện mới v1.3.0 · Hybrid Web + Desktop
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201d1a] border border-[#fff0e0]/15 text-[#b5ada4] text-xs font-bold">
                Cấp Key SePay tự động 24/7
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#f5f2ee] leading-[1.12]">
              AI Mở Studio —{" "}
              <span className="studio-amber-text">
                Tải Video 6 Nền Tảng &amp; Soi Fanpage Đối Thủ
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#b5ada4] leading-relaxed max-w-2xl">
              Bộ công cụ nghiên cứu nội dung &amp; tải video chuyên nghiệp cho{" "}
              <strong className="text-[#f5f2ee]">
                Creator, Affiliate, Chủ Shop &amp; Agency
              </strong>
              : giao diện Warm Obsidian tập trung tối đa, tải không logo 6 nền
              tảng, quét toàn bộ bài đăng Fanpage đối thủ xuất Excel (.csv) và
              tích hợp AI Dubbing.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <a
                href="#bang-gia"
                className="studio-btn-amber inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-[#f99316]/20"
              >
                <span>Chọn gói Pro (từ 129k) · Nhận Key ngay</span>
              </a>
              <Link
                href="/studio-downloader"
                className="studio-btn-amber-outline inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <Globe className="w-4 h-4" />
                <span>Dùng thử bản Web Miễn Phí</span>
              </Link>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-surface inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <Download className="w-4 h-4 text-[#f99316]" />
                <span>Tải bộ cài (.exe)</span>
              </a>
            </div>
          </div>

          {/* Right: Authentic Warm Obsidian Desktop Window Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#161412] border border-[#fff0e0]/15 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <div className="px-4 py-2.5 bg-[#12100e] border-b border-[#fff0e0]/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StudioBrandMark size={20} />
                  <span className="text-xs font-semibold text-[#f5f2ee]">
                    AI Mở Studio v1.3.0
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#f99316]/16 text-[#fbbf24] text-[10px] font-mono">
                  PRO LICENSE
                </span>
              </div>

              <div className="grid grid-cols-[104px_1fr]">
                <div className="bg-[#161412] border-r border-[#fff0e0]/10 p-2.5 space-y-1.5">
                  <div className="text-[10px] text-[#7e766e] px-1">Nền tảng</div>
                  {["TikTok", "Douyin", "Rednote", "Instagram", "Facebook", "YouTube"].map(
                    (name, idx) => (
                      <div
                        key={name}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium ${
                          idx === 0
                            ? "bg-[#f99316]/16 text-[#f5f2ee] border-l-2 border-[#f99316]"
                            : "text-[#b5ada4]"
                        }`}
                      >
                        {name}
                      </div>
                    ),
                  )}
                  <div className="pt-2 border-t border-[#fff0e0]/10 space-y-1">
                    <div className="px-2 py-1 rounded-md text-[10px] text-[#7e766e]">
                      Quản lý Cookie
                    </div>
                    <div className="px-2 py-1 rounded-md text-[10px] text-[#fbbf24]">
                      Bản quyền · PRO
                    </div>
                  </div>
                </div>

                <div className="bg-[#12100e] p-3.5 space-y-3">
                  <div className="flex gap-1.5">
                    <div className="flex-1 h-8 rounded-lg bg-[#201d1a] border border-[#fff0e0]/12 px-2.5 flex items-center text-[11px] text-[#7e766e] truncate">
                      Dán link video, kênh hoặc Fanpage...
                    </div>
                    <div className="h-8 px-3 rounded-lg bg-[#f99316] text-[#141210] text-[11px] font-bold flex items-center">
                      Phân tích
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { k: "6 Nền Tảng", v: "TikTok · Douyin · RedNote · FB · IG · YT" },
                      { k: "Soi Fanpage", v: "Quét 100+ bài & xuất Excel (.csv)" },
                      { k: "Chi phí Proxy", v: "0đ — chạy bằng IP & Cookie máy bạn" },
                      { k: "AI Dubbing", v: "Whisper + dịch & lồng tiếng Việt" },
                    ].map((cell) => (
                      <div
                        key={cell.k}
                        className="rounded-lg bg-[#201d1a] border border-[#fff0e0]/10 p-2.5 space-y-1"
                      >
                        <div className="text-[11px] font-bold text-[#f99316]">
                          {cell.k}
                        </div>
                        <div className="text-[10px] text-[#b5ada4] leading-snug">
                          {cell.v}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-[#7e766e]">
                    <span className="text-[#4ade80]">● Sẵn sàng</span>
                    <span>AI Mở Studio / v1.3.0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: FEATURES ────────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider studio-amber-text-adaptive">
            TRỌN BỘ WORKBENCH CHO CREATOR &amp; AGENCY
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Mọi công cụ săn nội dung viral trong 1 ứng dụng
          </h2>
        </div>

        <div className="studio-obsidian-shell grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-[#161412] border border-[#fff0e0]/12 p-5 space-y-3"
            >
              <span className="w-10 h-10 rounded-xl bg-[#f99316]/16 border border-[#f99316]/35 flex items-center justify-center text-[#f99316]">
                <f.icon className="w-5 h-5" />
              </span>
              <h3 className="text-base font-black text-[#f5f2ee]">{f.title}</h3>
              <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 3: 3 PRICING TIERS WITH SEPAY AUTO-KEY ─────────────── */}
      <section id="bang-gia" className="scroll-mt-24 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/45 text-[#f99316] text-xs font-extrabold uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Thanh toán VietQR SePay · Nhận Key sau 3–10 giây</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Chọn gói AI Mở Studio phù hợp nhu cầu của bạn
          </h2>
          <p className="text-sm text-slate-300">
            Cần dùng lẻ từng lần trên Web? Bạn có thể nạp{" "}
            <Link
              href="/studio-downloader"
              className="studio-amber-text-adaptive underline underline-offset-4 font-semibold"
            >
              Ví Credit từ 29.000đ
            </Link>{" "}
            ngay tại bản Web.
          </p>
        </div>

        <div className="studio-obsidian-shell grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {PLAN_ORDER.map((id) => {
            const plan = STUDIO_DOWNLOADER_PLANS[id];
            return (
              <div
                key={plan.id}
                className={`rounded-3xl bg-[#161412] p-6 sm:p-7 flex flex-col justify-between gap-6 border ${
                  plan.highlight
                    ? "border-[#f99316] shadow-[0_24px_60px_rgba(249,147,22,0.16)] relative"
                    : "border-[#fff0e0]/15"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 min-h-[26px]">
                    <span className="text-xs font-mono font-bold uppercase text-[#7e766e]">
                      {plan.maxDevices} MÁY WINDOWS
                    </span>
                    {plan.badge && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          plan.highlight
                            ? "bg-[#f99316] text-[#141210]"
                            : "bg-[#f99316]/16 text-[#fbbf24] border border-[#f99316]/35"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-[#f5f2ee]">
                      {plan.name.replace("AI Mở Studio — ", "")}
                    </h3>
                    <p className="text-xs text-[#b5ada4] mt-1">
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="pt-2 pb-3 border-b border-[#fff0e0]/10">
                    <div className="text-xs text-[#7e766e] line-through">
                      {plan.compareAt.toLocaleString("vi-VN")}đ
                    </div>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span
                        className={`text-3xl sm:text-4xl font-black ${
                          plan.highlight
                            ? "studio-amber-text"
                            : "text-[#f5f2ee]"
                        }`}
                      >
                        {plan.price.toLocaleString("vi-VN")}đ
                      </span>
                      <span className="text-xs font-semibold text-[#7e766e]">
                        {plan.unit}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {plan.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#f5f2ee]/90 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#f99316] shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <StudioDownloaderCheckoutButton
                  planId={plan.id}
                  label={`Mua ngay ${plan.price.toLocaleString("vi-VN")}đ · Nhận Key`}
                  highlight={plan.highlight}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 4: FAQ + SUPPORT ───────────────────────────────────── */}
      <section className="studio-obsidian-shell grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-3xl bg-[#161412] border border-[#fff0e0]/12 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl sm:text-2xl font-black text-[#f5f2ee]">
            Câu hỏi thường gặp
          </h2>
          <div className="divide-y divide-[#fff0e0]/10">
            {FAQS.map((item) => (
              <div key={item.q} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#f5f2ee]">
                  {item.q}
                </h3>
                <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl bg-[#161412] border border-[#f99316]/35 p-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#f99316]">
            <WifiOff className="w-4 h-4" />
            <span>Hỗ trợ cài đặt 1-1</span>
          </div>
          <h3 className="text-lg font-black text-[#f5f2ee]">
            Cần tư vấn cho team hoặc hỗ trợ cấu hình Cookie?
          </h3>
          <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
            Nhắn trực tiếp Zalo đội ngũ AI MỞ để xem demo thực tế hoặc được hỗ
            trợ cài đặt Ultraview nhanh trong 3 phút.
          </p>
          <div className="space-y-2.5 pt-1">
            <a
              href={CONTACT_INFO.hotline.zaloLink}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn-amber w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Nhắn Zalo {CONTACT_INFO.hotline.display}</span>
            </a>
            <a
              href={CONTACT_INFO.hotline.telLink}
              className="studio-btn-surface w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs"
            >
              <Phone className="w-4 h-4 text-[#f99316]" />
              <span>Gọi Hotline hỗ trợ</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
