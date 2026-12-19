import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  AudioWaveform,
  CheckCircle2,
  Cpu,
  Download,
  FileText,
  KeyRound,
  Layers,
  MessageCircle,
  Mic,
  Phone,
  ShieldCheck,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";
import { VoiceStudioCheckoutButton } from "@/components/voice-studio-checkout";
import {
  DEFAULT_VOICE_STUDIO_DOWNLOAD_URL,
  type VoiceStudioPlanId,
} from "@/lib/voice-studio-plans";

export const metadata: Metadata = {
  title: "Voice Studio — TTS CapCut & Ghép Voiceover .SRT Tự Động | AI MỞ Studio",
  description:
    "Ứng dụng desktop tạo giọng đọc AI CapCut (9 giọng Việt + 2 giọng Mỹ) không cần CapCut Pro, nhập file phụ đề .SRT tự động khớp timestamp từng giây và kết nối Voice Clone local 0đ API. Ưu đãi 50 suất tiên phong từ 99.000đ.",
  alternates: {
    canonical: "https://www.heyaimo.com/products/voice-studio",
  },
};

const FEATURES = [
  {
    icon: AudioWaveform,
    title: "Text → Speech 11 giọng CapCut",
    desc: "Sở hữu sẵn 9 giọng tiếng Việt + 2 giọng tiếng Anh (US) tự nhiên như người thật, tùy chỉnh tốc độ nói, nghe thử và xuất file ngay không cần đăng nhập CapCut Pro.",
  },
  {
    icon: FileText,
    title: "SRT → Voiceover tự khớp giờ",
    desc: "Nhập hoặc dán file phụ đề .SRT bất kỳ — app tự đọc từng dòng, tạo giọng nói và dùng FFmpeg căn chỉnh tốc độ khớp chính xác từng timestamp timeline.",
  },
  {
    icon: Mic,
    title: "Voice Clone local 0đ phí API",
    desc: "Kết nối trực tiếp với OmniVoice Studio chạy ngay trên máy cá nhân để nhân bản giọng nói thương hiệu không giới hạn ký tự, dữ liệu giọng mẫu không rời khỏi máy.",
  },
  {
    icon: Zap,
    title: "Cache audio thông minh & Nhật ký",
    desc: "Tự động lưu đệm những đoạn đã đọc để không phải tạo lại khi chỉnh sửa nhẹ, kèm bảng Activity Log trực quan theo dõi tiến độ từng câu phụ đề.",
  },
  {
    icon: WifiOff,
    title: "Chạy giao diện Offline tới 7 ngày",
    desc: "Toàn bộ giao diện đóng gói gọn trong ứng dụng Windows (.exe), xác thực chữ ký Ed25519 an toàn và hỗ trợ chạy offline trong thời gian ân hạn 7 ngày.",
  },
  {
    icon: KeyRound,
    title: "Chuyển máy & Quản lý slot linh hoạt",
    desc: "Hỗ trợ gỡ giấy phép ngay trong app khi muốn đổi sang máy tính khác — tự động giải phóng slot trên hệ thống bản quyền của AI MỞ mà không cần chờ đợi.",
  },
];

const PRICING_TIERS: {
  id: VoiceStudioPlanId;
  badge: string;
  name: string;
  subtitle: string;
  compareAt: string;
  price: string;
  unit: string;
  highlight: boolean;
  hook: string;
  features: string[];
  cta: string;
}[] = [
  {
    id: "starter",
    badge: "TRẢI NGHIỆM NHANH · 1 MÁY",
    name: "Gói 1 — STARTER",
    subtitle: "Thuê bao tháng · Đầy đủ tính năng",
    compareAt: "129.000đ",
    price: "99.000đ",
    unit: "/ tháng",
    highlight: false,
    hook: "Phù hợp để test thực tế trên kênh TikTok / YouTube của bạn trước khi nâng cấp lên gói năm tiết kiệm hơn.",
    features: [
      "Kích hoạt trên 1 máy tính Windows",
      "Đầy đủ Text → Speech 11 giọng CapCut",
      "Nhập file .SRT xuất Voiceover tự khớp timeline",
      "Kết nối Voice Clone local (OmniVoice Studio)",
      "Không giới hạn số lượng ký tự & số lần xuất file",
      "Cập nhật bản vá giao thức trong suốt thời hạn gói",
    ],
    cta: "Đăng ký Gói Starter (99k/tháng)",
  },
  {
    id: "creator-pro",
    badge: "50 SUẤT TIÊN PHONG · BÁN CHẠY NHẤT",
    name: "Gói 2 — CREATOR PRO",
    subtitle: "Bản quyền 12 tháng · Kích hoạt 2 máy",
    compareAt: "499.000đ/năm",
    price: "249.000đ",
    unit: "/ năm",
    highlight: true,
    hook: "Chỉ ~21k/tháng — rẻ bằng 1/10 CapCut Pro & Vbee! Cài song song 2 máy (PC văn phòng + Laptop ở nhà).",
    features: [
      "Kích hoạt đồng thời 2 máy tính (hỗ trợ gỡ/đổi máy)",
      "Trọn bộ Text → Speech 11 giọng CapCut không giới hạn",
      "SRT → Voiceover tự căn timestamp bằng FFmpeg",
      "Tích hợp Voice Clone local qua OmniVoice Studio",
      "Bao gồm toàn bộ bản cập nhật & vá giao thức trong 12 tháng",
      "Hỗ trợ cài đặt FFmpeg & kích hoạt nhanh qua Zalo",
    ],
    cta: "Giữ suất Creator Pro (249k/năm)",
  },
  {
    id: "studio-team",
    badge: "CHO TEAM EDIT & AGENCY · 5 MÁY",
    name: "Gói 3 — STUDIO / TEAM",
    subtitle: "Bản quyền 12 tháng · Kích hoạt 5 máy + Setup 1-1",
    compareAt: "1.190.000đ/năm",
    price: "699.000đ",
    unit: "/ năm",
    highlight: false,
    hook: "Chỉ ~140k/máy/năm cho cả đội dựng video — tặng kèm hỗ trợ cài đặt OmniVoice Voice Clone 1-1 qua UltraView.",
    features: [
      "Kích hoạt đồng thời tối đa 5 máy tính trong team",
      "Toàn bộ tính năng của Gói Creator Pro",
      "Hỗ trợ cài đặt trọn gói FFmpeg + OmniVoice Voice Clone 1-1",
      "Ưu tiên xử lý sự cố & bản cập nhật mới sớm nhất",
      "Quản lý & reset thiết bị nhanh khi thay đổi nhân sự",
      "Hỗ trợ kỹ thuật trực tiếp qua Zalo ưu tiên",
    ],
    cta: "Đăng ký Gói Studio / Team (699k/năm)",
  },
];

const FAQS = [
  {
    q: "Tôi có cần mua tài khoản CapCut Pro hay trả thêm phí API ký tự không?",
    a: "Không cần. Voice Studio không yêu cầu đăng nhập tài khoản CapCut Pro và không tính phí theo ký tự. Bạn mua bản quyền 1 lần theo gói và tạo giọng đọc thoải mái phục vụ công việc.",
  },
  {
    q: "Tính năng SRT → Voiceover hoạt động như thế nào?",
    a: "Bạn chỉ cần xuất file phụ đề .SRT (từ CapCut, Whisper hoặc tool dịch phụ đề), kéo thả vào tab SRT của Voice Studio, chọn giọng đọc rồi bấm tạo. App tự động đọc từng câu và dùng FFmpeg căn chỉnh tốc độ sao cho file audio xuất ra khớp chính xác từng mốc thời gian.",
  },
  {
    q: "Nếu sau này CapCut thay đổi giao thức kỹ thuật thì sao?",
    a: "Mọi gói bản quyền đều bao gồm cam kết cập nhật bản vá miễn phí trong suốt thời hạn gói (12 tháng với gói Năm). Đây cũng là lý do AI MỞ bán gói 12 tháng minh bạch thay vì hứa 'trọn đời' thiếu thực tế.",
  },
  {
    q: "Tôi đổi máy tính mới thì có chuyển được bản quyền sang máy mới không?",
    a: "Có. Bạn chỉ cần bấm nút Gỡ giấy phép (Deactivate) trên máy cũ để giải phóng slot, sau đó nhập lại đúng mã Key đó trên máy mới là dùng tiếp bình thường.",
  },
  {
    q: "Sau khi thanh toán, tôi nhận phần mềm và mã kích hoạt trong bao lâu?",
    a: "Ngay sau khi xác nhận chuyển khoản qua Zalo 0988.366.917, AI MỞ gửi ngay bộ cài Voice Studio (.exe) kèm mã License Key riêng được cấp trực tiếp từ hệ thống www.heyaimo.com (mất chưa tới 2 phút).",
  },
];

export default function VoiceStudioProductPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Voice Studio — TTS CapCut & SRT Voiceover",
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "MultimediaApplication",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "VND",
      lowPrice: "99000",
      highPrice: "699000",
      offerCount: "3",
    },
    publisher: {
      "@type": "Organization",
      name: "AI MỞ Studio",
      url: "https://www.heyaimo.com",
    },
  };

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12 sm:space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 text-xs font-semibold">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Kho Sản phẩm số</span>
        </Link>
        <span className="text-slate-500 dark:text-slate-400 font-mono">
          AI MỞ STUDIO · VOICE STUDIO (TTS CAPCUT)
        </span>
      </div>

      {/* ── SECTION 1: FLAGSHIP HERO ─────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-[#101420] border border-cyan-400/45 p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <div
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #22d3ee 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, #a855f7 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/45 text-cyan-300 text-xs font-extrabold uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                Ưu đãi 50 suất tiên phong · Giảm 50%
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                Windows 10/11 (.exe) · Cấp Key tức thì
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.12]">
              Voice Studio —{" "}
              <span className="text-cyan-300">
                TTS CapCut &amp; Ghép .SRT Tự Động
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Công cụ làm giọng đọc AI chuyên dụng cho <strong className="text-white">Creator, Review phim, TikTok, Reels &amp; Affiliate</strong>:
              chuyển văn bản thành <strong className="text-white">11 giọng CapCut</strong> tự nhiên không cần tài khoản CapCut Pro,
              kéo thả file <strong className="text-white">.SRT tự động căn khớp từng giây</strong> và hỗ trợ{" "}
              <strong className="text-white">Voice Clone local 0đ API</strong>.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <AudioWaveform className="w-5 h-5 text-cyan-400 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">11 giọng CapCut</div>
                  <div className="text-[11px] text-slate-400">9 Việt · 2 Anh (US)</div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <Layers className="w-5 h-5 text-violet-400 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">SRT khớp từng giây</div>
                  <div className="text-[11px] text-slate-400">Tự ghép qua FFmpeg</div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <Cpu className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">0đ phí ký tự</div>
                  <div className="text-[11px] text-slate-400">Tích hợp Voice Clone</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <a
                href="#bang-gia"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-cyan-400/20"
              >
                <span>Mua Key tự động (từ 99k)</span>
              </a>
              <a
                href={DEFAULT_VOICE_STUDIO_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 font-bold text-sm whitespace-nowrap transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Tải bộ cài Windows (.exe)</span>
              </a>
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Zalo {CONTACT_INFO.hotline.display}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full rounded-2xl overflow-hidden border border-cyan-400/45 shadow-[0_24px_55px_rgba(0,0,0,0.75)] bg-[#0b101d]">
              <Image
                src="/images/products/voice-studio-hero.jpg"
                alt="Voice Studio — TTS CapCut & SRT Voiceover"
                width={1376}
                height={768}
                className="w-full h-auto object-cover"
                priority
              />
            </div>
            <p className="mt-3 text-xs text-slate-400 text-center">
              Giao diện Dark Mode gọn nhẹ, cài đặt nhanh trên Windows — mở lên là xuất giọng đọc ngay.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: 6 TÍNH NĂNG CỐT LÕI ──────────────────────────── */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
            Tối ưu cho quy trình sản xuất video ngắn
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Trọn bộ công cụ lồng tiếng AI trong 1 ứng dụng desktop
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Không còn cảnh copy từng đoạn nhỏ vào CapCut rồi thu âm lại hay tốn hàng trăm nghìn mỗi tháng cho gói ký tự giới hạn.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-[#121826] border border-white/10 p-5 space-y-3 shadow-sm hover:border-cyan-400/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-white">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 3: BẢNG GIÁ 3 GÓI TIÊN PHONG ─────────────────────── */}
      <section id="bang-gia" className="scroll-mt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-600 dark:text-cyan-300 text-xs font-extrabold uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            Ưu đãi 50 suất tiên phong
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Chọn gói bản quyền phù hợp nhu cầu của bạn
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Kích hoạt ngay qua mã License Key chính chủ trên <strong className="text-slate-900 dark:text-white">www.heyaimo.com</strong>.
            Hết 50 suất tiên phong sẽ quay về giá niêm yết.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all ${
                tier.highlight
                  ? "bg-[#101420] text-white border-cyan-400 shadow-[0_20px_50px_rgba(34,211,238,0.18)] ring-2 ring-cyan-400/50"
                  : "bg-[#121826] text-white border-white/10 shadow-sm"
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-2">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${
                      tier.highlight
                        ? "bg-cyan-400/20 text-cyan-300 border border-cyan-400/45"
                        : "bg-white/10 text-slate-200 border border-white/10"
                    }`}
                  >
                    {tier.badge}
                  </span>
                  <h3 className="text-xl font-black text-white">{tier.name}</h3>
                  <p className="text-xs font-medium text-slate-300">
                    {tier.subtitle}
                  </p>
                </div>

                {/* Price Block */}
                <div className="rounded-2xl p-4 border bg-white/[0.04] border-white/10">
                  <div className="text-xs font-semibold line-through text-slate-400">
                    Giá gốc: {tier.compareAt}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span
                      className={`text-3xl sm:text-4xl font-black tracking-tight ${
                        tier.highlight ? "text-cyan-300" : "text-white"
                      }`}
                    >
                      {tier.price}
                    </span>
                    <span className="text-xs font-bold text-slate-300">
                      {tier.unit}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed font-medium text-emerald-300">
                    {tier.hook}
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-2.5 text-xs sm:text-[13px]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.highlight ? "text-cyan-400" : "text-emerald-400"
                        }`}
                      />
                      <span className="text-slate-200">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <VoiceStudioCheckoutButton
                  planId={tier.id}
                  label={tier.cta}
                  highlight={tier.highlight}
                />
                <a
                  href={CONTACT_INFO.hotline.zaloLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-400 hover:text-cyan-300 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hoặc tư vấn trực tiếp qua Zalo {CONTACT_INFO.hotline.display}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 4: SO SÁNH & FAQ ─────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-3xl bg-[#101420] border border-cyan-400/40 p-6 sm:p-8 text-white space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
            Vì sao Creator chọn Voice Studio?
          </span>
          <h2 className="text-xl sm:text-2xl font-black leading-snug text-white">
            Tiết kiệm 80–90% chi phí làm giọng đọc mỗi năm
          </h2>
          <div className="space-y-3 text-xs sm:text-sm text-slate-300">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="font-bold text-white">So với CapCut Pro (~200k–250k/tháng):</div>
              <p className="mt-1 text-slate-300 leading-relaxed">
                CapCut Pro tốn gần <strong className="text-white">2,4 triệu/năm</strong> nhưng không có tính năng kéo thả file <strong className="text-white">.SRT xuất voiceover hàng loạt</strong> thành file audio độc lập.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="font-bold text-white">So với Vbee / ElevenLabs (150k–500k/tháng):</div>
              <p className="mt-1 text-slate-300 leading-relaxed">
                Các nền tảng tính phí theo ký tự khiến dân làm video dài/review phim rất nhanh cạn quota. Voice Studio chỉ <strong className="text-white">249k/năm cho 2 máy</strong>, dùng thoải mái không lo đếm ký tự.
              </p>
            </div>
          </div>

          <div className="pt-1 flex items-center gap-2 text-xs text-emerald-300 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Cam kết hỗ trợ &amp; cập nhật bản vá trong suốt 12 tháng</span>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <a
              href={CONTACT_INFO.hotline.zaloLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs sm:text-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Nhắn Zalo nhận Key ngay</span>
            </a>
            <a
              href={CONTACT_INFO.hotline.telLink}
              className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs sm:text-sm"
            >
              <Phone className="w-4 h-4" />
              <span>{CONTACT_INFO.hotline.display}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-[#121826] border border-white/10 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Câu hỏi thường gặp
          </h2>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="pb-4 border-b border-white/10 last:border-b-0 last:pb-0 space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-white">
                  {item.q}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
