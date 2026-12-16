import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  CreditCard,
  EyeOff,
  FileSpreadsheet,
  MessageCircle,
  PackagePlus,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";

export const metadata: Metadata = {
  title: "MobileOps Pro — Hệ Điều Hành Cửa Hàng Điện Thoại | AI MỞ Studio",
  description:
    "Ứng dụng quản lý cửa hàng điện thoại chuyên sâu cho chủ shop hay ra ngoài: quản lý theo IMEI, ẩn giá vốn, phiếu bảo hành Zalo, nhận sửa chữa, linh kiện, thu chi & báo cáo Telegram 24/7. Ưu đãi 30 suất tiên phong từ 890.000đ.",
  alternates: {
    canonical: "https://www.heyaimo.com/products/mobileops-pro",
  },
};

const MODULES = [
  {
    icon: Smartphone,
    title: "Bán máy theo từng IMEI",
    desc: "Xuất bán chuẩn theo mã IMEI, kiểm tra lịch sử máy, tự động ghi nhận doanh thu, lợi nhuận thực và nhân viên chốt đơn.",
  },
  {
    icon: ShoppingBag,
    title: "Bán phụ kiện siêu tốc",
    desc: "Ốp lưng, cường lực, cáp sạc lên đơn trong 3 chạm, tự trừ tồn kho phụ kiện không sợ thất thoát lặt vặt.",
  },
  {
    icon: PackagePlus,
    title: "Nhập hàng & Đổ tồn kho Excel",
    desc: "Nhập từng máy hoặc nhập hàng loạt từ file Excel mẫu, ghi nhận nhà cung cấp, tình trạng máy và giá nhập bí mật.",
  },
  {
    icon: Wrench,
    title: "Nhận máy sửa chuyên nghiệp",
    desc: "Tạo phiếu nhận sửa kèm ảnh chụp thực tế tình trạng máy lưu Cloud — tránh tranh cãi khi khách nhận lại máy.",
  },
  {
    icon: Cpu,
    title: "Dùng linh kiện & Tính lãi sửa",
    desc: "Xuất linh kiện gắn trực tiếp vào từng phiếu sửa, tự động trừ kho linh kiện và tính chính xác lãi ròng của ca sửa.",
  },
  {
    icon: ShieldCheck,
    title: "Trả máy & Phiếu bảo hành Zalo",
    desc: "Trả máy 1 chạm, xuất ngay phiếu bảo hành chuyên nghiệp gửi thẳng qua Zalo cho khách hàng — tăng uy tín shop.",
  },
  {
    icon: CreditCard,
    title: "Thu / Chi minh bạch theo ca",
    desc: "Tách bạch tiền mặt, chuyển khoản, chi phí vận hành hằng ngày. Chủ shop biết ngay cuối ngày két còn đúng bao nhiêu.",
  },
  {
    icon: ClipboardCheck,
    title: "Việc cần làm & Báo cáo Telegram",
    desc: "Giao việc theo ca cho nhân viên. Master Agent tự gửi báo cáo 08:30 sáng, 21:00 tối và cảnh báo bất thường qua Telegram.",
  },
];

const PRICING_TIERS = [
  {
    id: "starter",
    badge: "30 SHOP ĐẦU TIÊN · GIẢM 55%",
    name: "Gói 1 — KHỞI ĐỘNG",
    subtitle: "Bản Local trọn đời · Mua 1 lần dùng mãi",
    compareAt: "1.990.000đ",
    price: "890.000đ",
    unit: "trọn đời",
    highlight: false,
    hook: "Rẻ hơn tiền 1 lần thay màn hình iPhone — đầy đủ quản lý IMEI, ẩn giá vốn & phiếu bảo hành Zalo.",
    features: [
      "Trọn bộ 8 nghiệp vụ chuẩn ngành điện thoại",
      "Quản lý máy theo từng IMEI & tồn kho phụ kiện",
      "Phân quyền ẩn giá vốn tuyệt đối với nhân viên",
      "Xuất phiếu bảo hành gửi Zalo & import kho Excel",
      "Chạy trên máy/mạng nội bộ cửa hàng, 0đ phí duy trì",
      "Tặng kèm video hướng dẫn tự cài đặt chi tiết",
    ],
    cta: "Đăng ký Gói Khởi Động (890k)",
  },
  {
    id: "cloud",
    badge: "PHỔ BIẾN NHẤT · GIỮ GIÁ TRỌN ĐỜI",
    name: "Gói 2 — CLOUD ONLINE",
    subtitle: "Thuê bao năm · Đồng bộ 4G/5G nhiều iPhone",
    compareAt: "2.490.000đ/năm",
    price: "1.200.000đ",
    unit: "/ năm",
    highlight: true,
    hook: "Chỉ 100k/tháng (≈ 3.300đ/ngày) — rẻ bằng 1/3 KiotViet Pro, cam kết giữ nguyên giá 1,2tr trọn đời khi gia hạn cho 30 shop tiên phong!",
    features: [
      "Toàn bộ tính năng của Gói Khởi Động",
      "Đồng bộ Cloud 24/7 qua 4G/5G trên nhiều iPhone/Android",
      "Chủ shop đi ra ngoài xem doanh thu & đơn bán theo thời gian thực",
      "Lưu trữ ảnh chứng từ nhận máy, hóa đơn trên Cloud an toàn",
      "Bật sẵn Master Agent tự động báo cáo Telegram 08:30 & 21:00",
      "Cập nhật tính năng mới & hỗ trợ kỹ thuật xuyên suốt",
    ],
    cta: "Giữ suất Cloud Online (1.200k/năm)",
  },
  {
    id: "whitelabel",
    badge: "CHÌA KHÓA TRAO TAY · SETUP 1-1",
    name: "Gói 3 — THƯƠNG HIỆU RIÊNG",
    subtitle: "Cài đặt trọn gói 1-1 theo đúng quy trình shop",
    compareAt: "5.000.000đ",
    price: "3.000.000đ",
    unit: "trọn gói",
    highlight: false,
    hook: "Dành cho chủ shop đã có doanh thu đều, muốn sở hữu app mang đúng tên, logo, màu sắc và công thức hoa hồng riêng.",
    features: [
      "Gắn Logo, tên cửa hàng, màu sắc & tên miền phụ riêng",
      "Đội ngũ AI Mở cài đặt 1-1 từ A–Z trên hạ tầng riêng của shop",
      "Hỗ trợ đổ toàn bộ dữ liệu tồn kho ban đầu từ Excel/sổ cũ",
      "Tùy chỉnh công thức tính hoa hồng bán máy / sửa chữa cho nhân viên",
      "Kết nối Telegram Bot báo cáo riêng cho chủ shop",
      "Đào tạo trực tiếp nhân viên thao tác thành thạo trong 1 buổi",
    ],
    cta: "Đặt lịch Setup 1-1 (3.000k)",
  },
];

const FAQS = [
  {
    q: "Nhân viên bán hàng có thấy giá nhập (giá vốn) của máy không?",
    a: "Tuyệt đối không. Hệ thống tách biệt rõ tài khoản Chủ shop và Nhân viên: nhân viên chỉ thấy giá bán và thao tác bán máy/nhận sửa, toàn bộ giá vốn, biên lợi nhuận và báo cáo lãi ròng chỉ chủ shop xem được.",
  },
  {
    q: "Tôi hay đi ra ngoài lấy hàng, làm sao biết nhân viên có báo thiếu đơn hay không?",
    a: "Mỗi giao dịch bán máy, nhận sửa hoặc thu/chi đều ghi rõ thời gian, người thao tác và kèm ảnh chứng từ. Với Gói Cloud Online & Thương hiệu riêng, Master Agent tự động tổng hợp gửi Telegram lúc 08:30 sáng, 21:00 tối và cảnh báo ngay khi có bất thường.",
  },
  {
    q: "App cài trên iPhone có cần lên App Store không?",
    a: "Không cần. MobileOps Pro chạy chuẩn PWA — mở bằng Safari trên iPhone rồi bấm 'Thêm vào màn hình chính' trong 30 giây là có biểu tượng app riêng, chạy mượt toàn màn hình qua 4G/5G.",
  },
  {
    q: "Tôi chưa rành công nghệ, có xem video demo thực tế trước khi mua được không?",
    a: "Có. Anh/chị chỉ cần nhắn Zalo 0988.366.917, bên em gửi ngay video demo thực tế đầy đủ 8 nghiệp vụ đang vận hành tại cửa hàng để xem kỹ trước khi quyết định.",
  },
];

export default function MobileOpsProPage() {
  return (
    <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12 sm:space-y-16">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 text-xs font-semibold">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Kho Sản phẩm số</span>
        </Link>
        <span className="text-slate-500 dark:text-slate-400 font-mono">
          AI MỞ STUDIO · MOBILEOPS PRO
        </span>
      </div>

      {/* ── SECTION 1: FLAGSHIP HERO ─────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-[#111015] border border-[#e5b85c]/40 p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #f3c462 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5b85c]/15 border border-[#e5b85c]/45 text-[#f6d07a] text-xs font-extrabold uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                Ưu đãi 30 suất tiên phong · Giảm tới 55%
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                Đã vận hành thực tế tại Anh Táo Mobile
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.12]">
              MobileOps Pro —{" "}
              <span className="text-[#f3c462]">
                Hệ Điều Hành Cửa Hàng Điện Thoại
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Sinh ra dành riêng cho <strong className="text-white">chủ cửa hàng điện thoại bận rộn phải ra ngoài nhiều</strong>:
              quản lý chặt từng máy theo <strong className="text-white">IMEI</strong>, ẩn giá vốn với nhân viên,
              xuất <strong className="text-white">phiếu bảo hành gửi Zalo</strong>, theo dõi sửa chữa – linh kiện – thu chi
              và nhận báo cáo tự động qua <strong className="text-white">Telegram 24/7</strong> ngay trên iPhone.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <EyeOff className="w-5 h-5 text-[#f3c462] shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">Ẩn giá vốn 100%</div>
                  <div className="text-[11px] text-slate-400">Phân quyền Chủ / NV</div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">Chuẩn kho IMEI</div>
                  <div className="text-[11px] text-slate-400">Đổ tồn kho Excel nhanh</div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3">
                <BellRing className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <div className="text-xs font-extrabold text-white">Báo cáo Telegram</div>
                  <div className="text-[11px] text-slate-400">08:30 · 21:00 tự động</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <a
                href="#bang-gia"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#f3c462] hover:bg-[#e5b44e] text-[#17120a] font-black text-sm transition-all shadow-lg shadow-[#f3c462]/20"
              >
                <span>Xem 3 Gói Giá Tiên Phong (từ 890k)</span>
              </a>
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-bold text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#f3c462]" />
                <span>Nhận Video Demo qua Zalo ({CONTACT_INFO.hotline.display})</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[430px] rounded-2xl overflow-hidden border border-[#e5b85c]/45 shadow-[0_24px_55px_rgba(0,0,0,0.75)] bg-[#18161a]">
              <Image
                src="/images/products/mobileops-pro-hero.jpg"
                alt="Mockup ứng dụng MobileOps Pro trên iPhone"
                width={1024}
                height={1024}
                className="w-full h-auto object-cover"
                priority
              />
            </div>
            <p className="mt-3 text-xs text-slate-400 text-center">
              Giao diện PWA tối giản 8 nút thao tác lớn — nhân viên mới nhìn 2 phút biết dùng ngay.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: 8 NGHIỆP VỤ CHUẨN NGÀNH MOBILE ────────────────── */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-[#f3c462]">
            Thiết kế đúng cho ngành điện thoại
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Trọn bộ 8 nghiệp vụ trên 1 màn hình điện thoại
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Không nhồi nhét hàng trăm menu thừa như phần mềm bán hàng đại trà. Mọi thao tác tại quầy đều gom gọn trong 8 ô lớn rõ ràng.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-2xl bg-white dark:bg-[#14151c] border border-slate-200 dark:border-white/10 p-5 space-y-3 shadow-xs hover:border-amber-500/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center text-amber-600 dark:text-[#f3c462]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {mod.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {mod.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 3: BẢNG GIÁ 3 GÓI TIÊN PHONG ─────────────────────── */}
      <section id="bang-gia" className="scroll-mt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-[#f6d07a] text-xs font-extrabold uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            Chương trình 30 shop tiên phong
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Chọn gói phù hợp với quy mô cửa hàng
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Giá ưu đãi chỉ áp dụng cho <strong className="text-slate-900 dark:text-white">30 chủ shop đầu tiên</strong>.
            Hết 30 suất sẽ quay về giá niêm yết.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all ${
                tier.highlight
                  ? "bg-[#121117] text-white border-[#f3c462] shadow-[0_20px_50px_rgba(243,196,98,0.18)] ring-1 ring-[#f3c462]/40"
                  : "bg-white dark:bg-[#14151c] text-slate-900 dark:text-white border-slate-200 dark:border-white/10 shadow-sm"
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-2">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider ${
                      tier.highlight
                        ? "bg-[#f3c462]/20 text-[#f6d07a] border border-[#f3c462]/40"
                        : "bg-slate-100 dark:bg-white/8 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {tier.badge}
                  </span>
                  <h3 className="text-xl font-black">{tier.name}</h3>
                  <p
                    className={`text-xs font-medium ${
                      tier.highlight ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {tier.subtitle}
                  </p>
                </div>

                {/* Price Block */}
                <div
                  className={`rounded-2xl p-4 border ${
                    tier.highlight
                      ? "bg-white/[0.05] border-white/10"
                      : "bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10"
                  }`}
                >
                  <div className="text-xs font-semibold line-through text-slate-400">
                    Giá gốc: {tier.compareAt}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span
                      className={`text-3xl sm:text-4xl font-black tracking-tight ${
                        tier.highlight ? "text-[#f3c462]" : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {tier.price}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        tier.highlight ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {tier.unit}
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed font-medium ${
                      tier.highlight ? "text-emerald-300" : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {tier.hook}
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-2.5 text-xs sm:text-[13px]">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.highlight ? "text-[#f3c462]" : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      />
                      <span className={tier.highlight ? "text-slate-200" : "text-slate-700 dark:text-slate-300"}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-sm transition-all ${
                  tier.highlight
                    ? "bg-[#f3c462] hover:bg-[#e5b44e] text-[#17120a] shadow-lg shadow-[#f3c462]/20"
                    : "bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900"
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{tier.cta}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 4: SO SÁNH & FAQ ─────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-3xl bg-[#111015] border border-[#e5b85c]/30 p-6 sm:p-8 text-white space-y-4">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#f3c462]">
            Vì sao chủ shop mobile chuyển sang MobileOps Pro?
          </span>
          <h2 className="text-xl sm:text-2xl font-black leading-snug">
            Chuyên sâu ngành điện thoại hơn, chi phí chỉ bằng 1/3
          </h2>
          <div className="space-y-3 text-xs sm:text-sm text-slate-300">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="font-bold text-white">So với KiotViet / Sapo bản phổ thông:</div>
              <p className="mt-1 text-slate-300 leading-relaxed">
                Phần mềm đại trà thu 3–4 triệu/năm nhưng thiếu luồng <strong className="text-white">nhận sửa → xuất linh kiện → trả máy → phiếu BH Zalo</strong> và giao diện trên điện thoại nhiều bước rườm rà.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="font-bold text-white">So với quản lý bằng sổ sách / Excel:</div>
              <p className="mt-1 text-slate-300 leading-relaxed">
                Không sợ nhân viên nhầm giá, quên trừ linh kiện hay chủ shop phải gọi điện hỏi doanh thu mỗi tối. Mọi thứ tự đồng bộ về iPhone &amp; Telegram của bạn.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <a
              href={CONTACT_INFO.hotline.zaloLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#f3c462] hover:bg-[#e5b44e] text-[#17120a] font-black text-xs sm:text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Nhắn Zalo nhận Video Demo</span>
            </a>
            <a
              href={CONTACT_INFO.hotline.telLink}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-bold text-xs sm:text-sm"
            >
              <Phone className="w-4 h-4 text-[#f3c462]" />
              <span>{CONTACT_INFO.hotline.display}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#14151c] border border-slate-200 dark:border-white/10 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Câu hỏi thường gặp
          </h2>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="pb-4 border-b border-slate-200 dark:border-white/10 last:border-b-0 last:pb-0 space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {item.q}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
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
