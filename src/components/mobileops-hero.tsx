import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";

export function MobileOpsHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
      <div className="relative overflow-hidden rounded-3xl bg-[#101420] border border-[#e5b85c]/45 p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        {/* Ambient gold glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #f3c462 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left: Clean Minimal Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5b85c]/15 border border-[#e5b85c]/45 mobileops-gold-text text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Sản phẩm chủ lực · 30 suất tiên phong
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" />
                iPhone / Android (PWA)
              </span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.15]">
                MobileOps Pro —{" "}
                <span className="mobileops-gold-text">
                  Hệ Điều Hành Cửa Hàng Điện Thoại
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Quản lý IMEI, ẩn giá vốn, sửa chữa, phiếu bảo hành Zalo &amp; báo cáo Telegram tự động 24/7.
              </p>
            </div>

            {/* Compact Price Strip */}
            <div className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-[#e5b85c]/12 border border-[#e5b85c]/45 px-4 py-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                Từ
              </span>
              <span className="text-2xl sm:text-3xl font-black mobileops-gold-text">
                890.000đ
              </span>
              <span className="text-xs text-slate-400 line-through">
                1.990.000đ
              </span>
              <span className="text-xs font-semibold text-slate-300">
                · 3 gói linh hoạt
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/products/mobileops-pro"
                className="mobileops-btn-gold inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-[#f3c462]/20"
              >
                <span>Xem chi tiết</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border font-bold text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tư vấn Zalo</span>
              </a>
            </div>
          </div>

          {/* Right: Clean Product Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <Link
              href="/products/mobileops-pro"
              className="group relative w-full max-w-[380px] rounded-2xl overflow-hidden border border-[#e5b85c]/40 shadow-[0_20px_50px_rgba(0,0,0,0.75)] bg-[#18161a]"
            >
              <Image
                src="/images/products/mobileops-pro-hero.jpg"
                alt="MobileOps Pro — Ứng dụng quản lý cửa hàng điện thoại"
                width={1024}
                height={1024}
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
                priority
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
