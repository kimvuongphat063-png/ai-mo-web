import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  AudioWaveform,
  CheckCircle2,
  MessageCircle,
  Monitor,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";

export function VoiceStudioHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#101420] border border-cyan-400/40 p-6 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        {/* Ambient cyan & violet glow matching TTS CapCut artwork */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #22d3ee 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{
            background: "radial-gradient(circle, #a855f7 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Sales Copy & Single Lifetime Offer */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/45 text-cyan-300 text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Mua đứt trọn đời · Giảm 60%
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/35 text-violet-200 text-xs font-bold">
                <Monitor className="w-3.5 h-3.5" />
                App Desktop Windows (.exe)
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-[1.14]">
                Voice Studio —{" "}
                <span className="text-cyan-300">
                  TTS CapCut &amp; Ghép Voiceover .SRT Tự Động
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Dành riêng cho <strong className="text-white">Creator, Review phim, TikTok/Reels &amp; Affiliate</strong>:
                tạo giọng đọc <strong className="text-white">CapCut siêu tự nhiên</strong> (9 giọng Việt + 2 giọng Mỹ) không cần tài khoản CapCut Pro,
                nhập file <strong className="text-white">.SRT tự động căn khớp từng giây</strong> và kết nối{" "}
                <strong className="text-white">Voice Clone local 0đ API</strong>.
              </p>
            </div>

            {/* 4 Key Strengths */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px] text-slate-200">
              {[
                "11 giọng CapCut tự nhiên · Không cần đăng nhập CapCut Pro",
                "Nhập file .SRT → xuất voiceover tự khớp timeline bằng FFmpeg",
                "Kết nối Voice Clone local (OmniVoice) không giới hạn ký tự",
                "Mua 1 lần dùng trọn đời cho 1–2 máy · Không phí duy trì",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Single Lifetime Pricing Highlight */}
            <div className="rounded-2xl bg-cyan-500/12 border border-cyan-400/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  Bản quyền trọn đời · Kích hoạt 1–2 máy
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-black text-cyan-300">
                    199.000đ
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    499.000đ
                  </span>
                  <span className="text-xs font-bold text-emerald-300">
                    · Thanh toán 1 lần duy nhất
                  </span>
                </div>
              </div>
              <div className="text-xs text-slate-200 font-semibold sm:text-right">
                Quét QR nhận Key tự động 24/7
                <div className="text-[11px] text-slate-400">
                  Không phí hàng tháng · Hỗ trợ đổi máy
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/products/voice-studio"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-cyan-400/20"
              >
                <AudioWaveform className="w-4 h-4" />
                <span>Mua trọn đời 199k · Xem chi tiết</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tư vấn nhanh · Zalo {CONTACT_INFO.hotline.display}</span>
              </a>
            </div>
          </div>

          {/* Right: Uploaded Artwork Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <Link
              href="/products/voice-studio"
              className="group relative w-full rounded-2xl overflow-hidden border border-cyan-400/45 shadow-[0_24px_55px_rgba(0,0,0,0.75)] bg-[#0b101d]"
            >
              <Image
                src="/images/products/voice-studio-hero.jpg"
                alt="Voice Studio — TTS CapCut & SRT Voiceover by AI Mở Studio"
                width={1376}
                height={768}
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Cấp Key tự động qua SePay · Tải bộ cài .exe ngay lập tức</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
