"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  KeyRound,
  Loader2,
  MessageCircle,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";
import { CONTACT_INFO } from "@/lib/organization";
import {
  STUDIO_DOWNLOADER_PLANS,
  type StudioDownloaderPlanId,
} from "@/lib/studio-downloader-plans";

interface CreatedOrder {
  orderId: string;
  transferCode: string;
  amount: number;
  qrUrl: string;
  expiresAt: string;
  bank: string;
  accountNumber: string;
  accountName: string;
}

interface IssuedLicense {
  key: string;
  planName: string | null;
  maxDevices: number;
  expiresAt: string | null;
}

export function StudioDownloaderCheckoutButton({
  planId,
  label,
  highlight = false,
}: {
  planId: StudioDownloaderPlanId;
  label: string;
  highlight?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-sm transition-all cursor-pointer ${
          highlight
            ? "voicestudio-btn-cyan shadow-lg shadow-cyan-400/20"
            : "mobileops-btn-dark border"
        }`}
      >
        <QrCode className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      {open && (
        <StudioDownloaderCheckoutModal
          planId={planId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function StudioDownloaderCheckoutModal({
  planId,
  onClose,
}: {
  planId: StudioDownloaderPlanId;
  onClose: () => void;
}) {
  const plan = STUDIO_DOWNLOADER_PLANS[planId];
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [status, setStatus] = useState<"idle" | "pending" | "paid" | "expired">(
    "idle",
  );
  const [license, setLicense] = useState<IssuedLicense | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/studio-downloader/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không tạo được mã QR thanh toán.");
        return;
      }
      setOrder(data);
      setStatus("pending");
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    if (!order || status !== "pending") return;

    let cancelled = false;
    const poll = async () => {
      try {
        const qs = new URLSearchParams();
        if (buyerEmail.trim()) qs.set("email", buyerEmail.trim());
        if (buyerName.trim()) qs.set("name", buyerName.trim());
        const res = await fetch(
          `/api/studio-downloader/order/${encodeURIComponent(order.orderId)}?${qs.toString()}`,
          { cache: "no-store" },
        );
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;

        if (data.status === "paid" && data.license) {
          setStatus("paid");
          setLicense(data.license);
          setDownloadUrl(data.downloadUrl || null);
        } else if (data.status === "expired") {
          setStatus("expired");
        }
      } catch {
        // Ignore transient network errors while polling
      }
    };

    const timer = setInterval(poll, 3000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [order, status, buyerEmail, buyerName]);

  function copyValue(key: string, text: string) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1800);
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sd-checkout-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#101420] border border-cyan-400/40 p-6 sm:p-7 text-white shadow-[0_24px_70px_rgba(0,0,0,0.85)] my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="pr-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Thanh toán VietQR SePay · Cấp Key tự động 24/7</span>
          </div>
          <h3 id="sd-checkout-title" className="text-xl font-black text-white">
            {plan.name}
          </h3>
          <p className="text-sm text-emerald-300 font-bold">
            {plan.price.toLocaleString("vi-VN")}đ{" "}
            <span className="text-xs text-slate-400 font-normal">
              ({plan.maxDevices} máy ·{" "}
              {plan.durationDays ? `${plan.durationDays} ngày` : "Trọn đời"})
            </span>
          </p>
        </div>

        {/* STEP 1: Enter buyer info */}
        {status === "idle" && (
          <form onSubmit={handleCreateOrder} className="mt-5 space-y-4">
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-300">
                  Tên của bạn (để lưu bảo hành)
                </span>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-300">
                  Email (để tra cứu lại Key khi cần)
                </span>
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="ban@email.com"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </label>
            </div>

            {error && (
              <p className="text-xs text-rose-400 font-semibold">{error}</p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="voicestudio-btn-cyan w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl disabled:opacity-60 font-black text-sm transition-all cursor-pointer"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang tạo mã QR...</span>
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  <span>
                    Tạo mã QR thanh toán ({plan.price.toLocaleString("vi-VN")}đ)
                  </span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center">
              Sau khi chuyển khoản đúng nội dung, hệ thống tự động hiển thị Mã
              License Key (SD-...) và link tải bộ cài trong 3–10 giây.
            </p>
          </form>
        )}

        {/* STEP 2: QR Pending */}
        {status === "pending" && order && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col items-center rounded-2xl bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.qrUrl}
                alt={`QR thanh toán ${order.transferCode}`}
                className="w-56 h-56 object-contain"
              />
              <span className="mt-1 text-[11px] font-bold text-slate-700">
                Quét bằng App Ngân hàng bất kỳ hoặc MoMo / ZaloPay
              </span>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Ngân hàng</span>
                <span className="font-bold text-white">{order.bank}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Số tài khoản</span>
                <button
                  type="button"
                  onClick={() => copyValue("acc", order.accountNumber)}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-white hover:text-cyan-300 cursor-pointer"
                >
                  <span>{order.accountNumber}</span>
                  {copiedField === "acc" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Chủ tài khoản</span>
                <span className="font-bold text-white">{order.accountName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Số tiền</span>
                <span className="font-black text-emerald-300">
                  {order.amount.toLocaleString("vi-VN")}đ
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <span className="text-slate-400">Nội dung CK (bắt buộc)</span>
                <button
                  type="button"
                  onClick={() => copyValue("code", order.transferCode)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/40 font-mono font-black text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                >
                  <span>{order.transferCode}</span>
                  {copiedField === "code" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-cyan-300 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang chờ xác nhận chuyển khoản tự động...</span>
            </div>
          </div>
        )}

        {/* STEP 3: Paid & License Key Issued */}
        {status === "paid" && license && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/40 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <div className="font-black text-emerald-300 text-sm">
                  Thanh toán thành công! Key bản quyền đã được kích hoạt.
                </div>
                <p className="text-slate-300">
                  Hãy lưu lại Mã License Key bên dưới. Bạn có thể dùng Key này
                  cho cả <strong className="text-white">Desktop App</strong> và{" "}
                  <strong className="text-white">mở khóa báo cáo Web</strong>.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#090d16] border border-cyan-400/45 p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] uppercase font-mono text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold">
                  <KeyRound className="w-3.5 h-3.5" />
                  Mã License Key của bạn
                </span>
                <span>Tối đa {license.maxDevices} máy</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-base sm:text-lg font-mono font-black text-white tracking-wider break-all">
                  {license.key}
                </code>
                <button
                  type="button"
                  onClick={() => copyValue("license", license.key)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 cursor-pointer"
                >
                  {copiedField === "license" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Đã copy</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Key</span>
                    </>
                  )}
                </button>
              </div>
              {license.expiresAt && (
                <div className="text-[11px] text-slate-400">
                  Hiệu lực đến:{" "}
                  <span className="text-slate-200 font-semibold">
                    {new Date(license.expiresAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="voicestudio-btn-cyan flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-xs transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải bộ cài AI Mở Studio (.exe)</span>
                </a>
              )}
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hỗ trợ Zalo</span>
              </a>
            </div>
          </div>
        )}

        {/* STEP 4: Expired */}
        {status === "expired" && (
          <div className="mt-5 space-y-4 text-center">
            <p className="text-sm text-amber-300 font-semibold">
              Mã QR đã hết hiệu lực sau 30 phút. Vui lòng tạo lại mã mới.
            </p>
            <button
              type="button"
              onClick={() => {
                setOrder(null);
                setStatus("idle");
              }}
              className="voicestudio-btn-cyan px-5 py-3 rounded-xl font-black text-sm cursor-pointer"
            >
              Tạo mã QR mới
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
