import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  AudioWaveform,
  MessageCircle,
  Monitor,
  Sparkles,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";

export function VoiceStudioHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#101420] border border-cyan-400/40 p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        {/* Ambient cyan & violet glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #22d3ee 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left: Clean Minimal Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/45 voicestudio-cyan-text text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Mua đứt trọn đời · Giảm 60%
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/35 text-violet-200 text-xs font-bold">
                <Monitor className="w-3.5 h-3.5" />
                Windows (.exe)
              </span>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.15]">
                Voice Studio —{" "}
                <span className="voicestudio-cyan-text">
                  TTS CapCut &amp; Ghép .SRT Tự Động
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                11 giọng CapCut tự nhiên, ghép phụ đề .SRT khớp từng giây &amp; Voice Clone local 0đ API.
              </p>
            </div>

            {/* Compact Price Strip */}
            <div className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-cyan-500/12 border border-cyan-400/50 px-4 py-3">
              <span className="text-2xl sm:text-3xl font-black voicestudio-cyan-text">
                199.000đ
              </span>
              <span className="text-xs text-slate-400 line-through">
                499.000đ
              </span>
              <span className="text-xs font-bold text-emerald-300">
                · Trọn đời · 1–2 máy
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/products/voice-studio"
                className="voicestudio-btn-cyan inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm whitespace-nowrap transition-all shadow-lg shadow-cyan-400/20"
              >
                <AudioWaveform className="w-4 h-4" />
                <span>Xem chi tiết &amp; Mua 199k</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm whitespace-nowrap transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tư vấn Zalo</span>
              </a>
            </div>
          </div>

          {/* Right: Clean Product Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <Link
              href="/products/voice-studio"
              className="group relative w-full rounded-2xl overflow-hidden border border-cyan-400/45 shadow-[0_24px_55px_rgba(0,0,0,0.75)] bg-[#0b101d]"
            >
              <Image
                src="/images/products/voice-studio-hero.jpg"
                alt="Voice Studio — TTS CapCut & SRT Voiceover"
                width={1376}
                height={768}
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
