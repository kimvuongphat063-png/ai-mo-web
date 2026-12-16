import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";

export function MobileOpsHero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
      <div className="relative overflow-hidden rounded-3xl bg-[#111015] border border-[#e5b85c]/40 p-6 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Ambient gold glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #f3c462 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-15 blur-3xl"
          style={{
            background: "radial-gradient(circle, #10b981 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Sales Copy & 3-Tier Price Teaser */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5b85c]/15 border border-[#e5b85c]/45 text-[#f6d07a] text-xs font-extrabold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Sản phẩm chủ lực · Ưu đãi 30 suất tiên phong
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" />
                Cài thẳng trên iPhone (PWA)
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-[1.14]">
                MobileOps Pro —{" "}
                <span className="text-[#f3c462]">
                  Hệ Điều Hành Cửa Hàng Điện Thoại
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Dành riêng cho <strong className="text-white">chủ shop điện thoại bận rộn, hay ra ngoài</strong>:
                kiểm soát chặt doanh thu, chi phí, nhân viên bán máy, tồn kho theo từng{" "}
                <strong className="text-white">IMEI</strong>, ẩn giá vốn tuyệt đối, phiếu bảo hành gửi Zalo và
                báo cáo Telegram tự động 24/7.
              </p>
            </div>

            {/* 4 Key Strengths */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px] text-slate-200">
              {[
                "8 nghiệp vụ chuẩn ngành: Bán máy, Sửa chữa, Linh kiện, Thu/Chi",
                "Quản lý theo IMEI · Ẩn giá vốn tuyệt đối với nhân viên",
                "Phiếu bảo hành gửi Zalo & chụp ảnh chứng từ lưu Cloud",
                "Báo cáo Telegram tự động 08:30 & 21:00 khi chủ đi vắng",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f3c462] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* 3-Tier Pioneer Pricing Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                  Gói 1 · Khởi động
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-black text-white">890k</span>
                  <span className="text-xs text-slate-400 line-through">1.990k</span>
                </div>
                <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">
                  Mua 1 lần · Dùng trọn đời
                </div>
              </div>

              <div className="rounded-2xl bg-[#e5b85c]/12 border border-[#e5b85c]/55 p-3.5 relative">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#f6d07a] font-bold">
                  Gói 2 · Cloud Online ★
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-black text-[#f6d07a]">1.200k</span>
                  <span className="text-xs text-slate-400 line-through">2.490k</span>
                </div>
                <div className="text-[11px] text-slate-200 font-semibold mt-0.5">
                  /năm · Giữ giá 1,2tr trọn đời
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                  Gói 3 · Setup 1-1
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-black text-white">3.000k</span>
                  <span className="text-xs text-slate-400 line-through">5.000k</span>
                </div>
                <div className="text-[11px] text-slate-300 font-semibold mt-0.5">
                  Logo, tồn kho & hoa hồng riêng
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/products/mobileops-pro"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#f3c462] hover:bg-[#e5b44e] font-black text-sm transition-all shadow-lg shadow-[#f3c462]/20"
                style={{ color: "#141008" }}
              >
                <span>Xem chi tiết &amp; 3 Gói Giá</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 font-bold text-sm transition-all"
                style={{ color: "#ffffff" }}
              >
                <MessageCircle className="w-4 h-4 text-[#f3c462]" />
                <span>Tư vấn &amp; xem Video Demo qua Zalo</span>
              </a>
            </div>
          </div>

          {/* Right: Real Product Mockup Showcase */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[420px] rounded-2xl overflow-hidden border border-[#e5b85c]/40 shadow-[0_20px_50px_rgba(0,0,0,0.75)] bg-[#18161a]">
              <Image
                src="/images/products/mobileops-pro-hero.jpg"
                alt="MobileOps Pro — Giao diện ứng dụng quản lý cửa hàng điện thoại trên iPhone"
                width={1024}
                height={1024}
                className="w-full h-auto object-cover"
                priority
              />
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-slate-300 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Đã vận hành thực tế tại Anh Táo Mobile · Hỗ trợ cài đặt 1-1</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
