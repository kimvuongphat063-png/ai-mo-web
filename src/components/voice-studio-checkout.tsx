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
  VOICE_STUDIO_PLANS,
  type VoiceStudioPlanId,
} from "@/lib/voice-studio-plans";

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

export function VoiceStudioCheckoutButton({
  planId,
  label,
  highlight = false,
}: {
  planId: VoiceStudioPlanId;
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
            ? "bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-400/20"
            : "mobileops-btn-dark border"
        }`}
      >
        <QrCode className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      {open && (
        <VoiceStudioCheckoutModal
          planId={planId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function VoiceStudioCheckoutModal({
  planId,
  onClose,
}: {
  planId: VoiceStudioPlanId;
  onClose: () => void;
}) {
  const plan = VOICE_STUDIO_PLANS[planId];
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
      const res = await fetch("/api/voice-studio/order", {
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
          `/api/voice-studio/order/${encodeURIComponent(order.orderId)}?${qs.toString()}`,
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
      aria-labelledby="vs-checkout-title"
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
            <span>Thanh toán tự động SePay · Cấp Key tức thì</span>
          </div>
          <h3 id="vs-checkout-title" className="text-xl font-black text-white">
            {plan.name}
          </h3>
          <p className="text-sm text-emerald-300 font-bold">
            {plan.price.toLocaleString("vi-VN")}đ{" "}
            <span className="text-xs text-slate-400 font-normal">
              (1–{plan.maxDevices} máy ·{" "}
              {plan.durationDays ? `${plan.durationDays} ngày` : "Trọn đời — Không hết hạn"})
            </span>
          </p>
        </div>

        {/* STEP 1: Enter optional info & generate QR */}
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
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-60 text-slate-950 font-black text-sm transition-all cursor-pointer"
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

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Ngay sau khi chuyển khoản, hệ thống tự động xác nhận trong 3–10 giây và hiển thị{" "}
              <strong className="text-white">Mã License Key + Link tải file .exe</strong> trực tiếp tại đây.
            </p>
          </form>
        )}

        {/* STEP 2: Waiting for QR payment */}
        {status === "pending" && order && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col items-center bg-white rounded-2xl p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.qrUrl}
                alt={`Mã QR thanh toán ${order.transferCode}`}
                className="w-56 h-56 object-contain"
              />
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Ngân hàng</span>
                <span className="font-bold text-white">
                  {order.bank} · {order.accountName}
                </span>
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
                <span className="text-slate-400">Số tiền chính xác</span>
                <span className="font-black text-emerald-300">
                  {order.amount.toLocaleString("vi-VN")}đ
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                <span className="text-slate-400">Nội dung CK (bắt buộc)</span>
                <button
                  type="button"
                  onClick={() => copyValue("code", order.transferCode)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/40 font-mono font-black text-cyan-300 cursor-pointer"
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

            <div className="flex items-center justify-center gap-2 text-xs text-cyan-300 font-semibold py-1">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Đang chờ chuyển khoản... (tự động cấp Key sau 3–10 giây)</span>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Giữ nguyên cửa sổ này sau khi chuyển khoản. Cần hỗ trợ nhắn Zalo{" "}
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline"
              >
                {CONTACT_INFO.hotline.display}
              </a>
              .
            </p>
          </div>
        )}

        {/* STEP 2B: Expired */}
        {status === "expired" && (
          <div className="mt-5 space-y-4 text-center">
            <p className="text-sm text-amber-300 font-semibold">
              Mã QR thanh toán đã hết hạn (30 phút).
            </p>
            <button
              type="button"
              onClick={() => {
                setOrder(null);
                setStatus("idle");
              }}
              className="w-full px-5 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-sm cursor-pointer"
            >
              Tạo mã QR mới
            </button>
          </div>
        )}

        {/* STEP 3: Paid — Show License Key + Download */}
        {status === "paid" && license && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <div className="text-sm font-black text-white">
                  Thanh toán thành công! Key của bạn đã sẵn sàng
                </div>
                <div className="text-xs text-emerald-200">
                  Hãy copy &amp; lưu lại mã License Key bên dưới ngay nhé.
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#090d16] border border-cyan-400/50 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Mã License Key của bạn</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-lg sm:text-xl font-mono font-black text-white tracking-wider select-all">
                  {license.key}
                </code>
                <button
                  type="button"
                  onClick={() => copyValue("license", license.key)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer"
                >
                  {copiedField === "license" ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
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
              <div className="text-[11px] text-slate-400 pt-1">
                {license.planName} · Tối đa {license.maxDevices} máy
                {license.expiresAt
                  ? ` · Hạn dùng đến ${new Date(license.expiresAt).toLocaleDateString("vi-VN")}`
                  : " · Trọn đời (Không hết hạn)"}
              </div>
            </div>

            {/* Download installer button */}
            {downloadUrl ? (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Tải bộ cài Voice Studio (.exe) ngay</span>
              </a>
            ) : (
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Nhận link tải .exe qua Zalo {CONTACT_INFO.hotline.display}</span>
              </a>
            )}

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 text-xs text-slate-300 space-y-1">
              <div className="font-bold text-white">Hướng dẫn kích hoạt trong 30 giây:</div>
              <p>1. Tải và chạy file cài đặt Windows (<code className="text-cyan-300">AI_MO_STUDIO_Setup_v1.0.0.exe</code>).</p>
              <p>2. Mở ứng dụng Voice Studio → dán mã Key <strong className="text-white">{license.key}</strong> → bấm <strong>Kích hoạt</strong>.</p>
              <p>3. Cần hỗ trợ cài đặt? Nhắn Zalo <strong className="text-cyan-300">{CONTACT_INFO.hotline.display}</strong>.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
