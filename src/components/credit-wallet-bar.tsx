"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Loader2,
  LogIn,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  CREDIT_COSTS,
  CREDIT_PACKS,
  DAILY_FREE_QUOTA,
  WELCOME_FREE_CREDITS,
  type CreditPack,
  type CreditPackId,
} from "@/lib/credit-packs";
import { CONTACT_INFO } from "@/lib/organization";

interface TopupOrder {
  orderId: string;
  transferCode: string;
  amount: number;
  qrUrl: string;
  expiresAt: string;
  bank: string;
  accountNumber: string;
  accountName: string;
}

export function CreditWalletBar({ returnPath }: { returnPath: string }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [dailyImageLeft, setDailyImageLeft] = useState<number>(0);
  const [dailyVideoLeft, setDailyVideoLeft] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/credits", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setUserEmail(data.userEmail ?? null);
      setBalance(typeof data.balance === "number" ? data.balance : 0);
      setDailyImageLeft(typeof data.dailyImageLeft === "number" ? data.dailyImageLeft : 0);
      setDailyVideoLeft(typeof data.dailyVideoLeft === "number" ? data.dailyVideoLeft : 0);
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  // Listen for events from embedded Web Tool iframe
  useEffect(() => {
    const onMessage = (evt: MessageEvent) => {
      if (evt.origin !== window.location.origin) return;
      const msg = evt.data;
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "aimo-credit-updated") {
        if (typeof msg.balance === "number") setBalance(msg.balance);
        if (typeof msg.dailyImageLeft === "number") setDailyImageLeft(msg.dailyImageLeft);
        if (typeof msg.dailyVideoLeft === "number") setDailyVideoLeft(msg.dailyVideoLeft);
      } else if (msg.type === "aimo-open-topup") {
        setModalOpen(true);
      } else if (msg.type === "aimo-require-login") {
        window.location.href = `/login?next=${encodeURIComponent(returnPath)}`;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [returnPath]);

  const loginHref = `/login?next=${encodeURIComponent(returnPath)}`;

  return (
    <>
      <div className="rounded-2xl bg-[#101420] border border-cyan-400/35 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Đang tải ví Credit...</span>
          </div>
        ) : authenticated ? (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-cyan-300">
                  <Coins className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[11px] text-slate-400 leading-none">
                    Miễn phí hôm nay (hồi 00:00) · Ví Credit {userEmail ? `(${userEmail})` : ""}
                  </div>
                  <div className="text-sm sm:text-base font-black text-white mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <span>
                      <span className="text-emerald-400">{dailyImageLeft}/{DAILY_FREE_QUOTA.image}</span>{" "}
                      <span className="text-xs font-semibold text-slate-300">ảnh</span>
                    </span>
                    <span className="text-slate-600">·</span>
                    <span>
                      <span className="text-emerald-400">{dailyVideoLeft}/{DAILY_FREE_QUOTA.video}</span>{" "}
                      <span className="text-xs font-semibold text-slate-300">video</span>
                    </span>
                    <span className="text-slate-600">·</span>
                    <span>
                      <span className="voicestudio-cyan-text">{balance}</span>{" "}
                      <span className="text-xs font-semibold text-slate-300">credits</span>
                    </span>
                  </div>
                </div>
              </div>
              <span className="text-xs text-slate-400 hidden lg:inline">
                Cấp 2: Ảnh {CREDIT_COSTS.image} credit · Video AI {CREDIT_COSTS.video}–{CREDIT_COSTS.video_pro} credits
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="voicestudio-btn-cyan inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl font-black text-xs cursor-pointer transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Nạp Credit (từ 29k)</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-cyan-300 shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-bold text-white">
                  Miễn phí mỗi ngày{" "}
                  <span className="text-emerald-400">
                    {DAILY_FREE_QUOTA.image} ảnh + {DAILY_FREE_QUOTA.video} video
                  </span>{" "}
                  &amp; tặng ngay{" "}
                  <span className="voicestudio-cyan-text">
                    {WELCOME_FREE_CREDITS} Credit
                  </span>
                </div>
                <div className="text-xs text-slate-300">
                  Tự động hồi lại 5 ảnh + 1 video lúc 00:00 mỗi ngày. Hết lượt mới trừ Ví Credit (nạp từ 29k).
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={loginHref}
                className="voicestudio-btn-cyan inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl font-black text-xs transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập nhận 7 Credit</span>
              </Link>
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <CreditTopupModal
          currentBalance={balance}
          onClose={() => setModalOpen(false)}
          onSuccess={(newBalance) => {
            setBalance(newBalance);
          }}
        />
      )}
    </>
  );
}

function CreditTopupModal({
  currentBalance,
  onClose,
  onSuccess,
}: {
  currentBalance: number;
  onClose: () => void;
  onSuccess: (newBalance: number) => void;
}) {
  const packs: CreditPack[] = Object.values(CREDIT_PACKS);
  const [selectedPack, setSelectedPack] = useState<CreditPackId>("pack-150");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TopupOrder | null>(null);
  const [status, setStatus] = useState<"choose" | "pending" | "paid" | "expired">("choose");
  const [addedCredits, setAddedCredits] = useState(0);
  const [newBalance, setNewBalance] = useState(currentBalance);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  async function handleCreateTopup() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/credits/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId: selectedPack }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không tạo được mã QR nạp Credit.");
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
        const res = await fetch(
          `/api/credits/topup/${encodeURIComponent(order.orderId)}`,
          { cache: "no-store" },
        );
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.status === "paid") {
          setStatus("paid");
          setAddedCredits(data.addedCredits || 0);
          setNewBalance(data.balance || currentBalance);
          onSuccess(data.balance || currentBalance);
        } else if (data.status === "expired") {
          setStatus("expired");
        }
      } catch {
        // ignore transient network errors
      }
    };
    const timer = setInterval(poll, 3000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [order, status, currentBalance, onSuccess]);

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
      aria-labelledby="credit-topup-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#101420] border border-cyan-400/40 p-6 sm:p-7 text-white shadow-[0_24px_70px_rgba(0,0,0,0.85)] my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider voicestudio-cyan-text">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Nạp Ví Credit tự động qua SePay · Cộng sau 3–10 giây</span>
          </div>
          <h3 id="credit-topup-title" className="text-xl font-black text-white">
            Chọn gói Credit AI Mở Studio
          </h3>
          <p className="text-xs text-slate-300">
            Số dư hiện tại: <strong className="text-white">{currentBalance} credits</strong> · Credit không bao giờ hết hạn.
          </p>
        </div>

        {/* STEP 1: Choose Pack */}
        {status === "choose" && (
          <div className="mt-5 space-y-4">
            <div className="space-y-2.5">
              {packs.map((pack) => {
                const active = selectedPack === pack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setSelectedPack(pack.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? "bg-cyan-500/12 border-cyan-400 ring-1 ring-cyan-400/50"
                        : "bg-white/[0.03] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-white">
                          {pack.name} · +{pack.credits} Credits
                        </span>
                        {pack.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-400/40 text-[10px] font-extrabold voicestudio-cyan-text">
                            {pack.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-300">{pack.subtitle}</div>
                    </div>
                    <div className="text-right shrink-0">
                      {pack.compareAt && (
                        <div className="text-[11px] line-through text-slate-400">
                          {pack.compareAt.toLocaleString("vi-VN")}đ
                        </div>
                      )}
                      <div className="text-lg font-black voicestudio-cyan-text">
                        {pack.price.toLocaleString("vi-VN")}đ
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {error && (
              <p className="text-xs text-rose-400 font-semibold">{error}</p>
            )}

            <button
              type="button"
              onClick={handleCreateTopup}
              disabled={creating}
              className="voicestudio-btn-cyan w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-sm cursor-pointer disabled:opacity-60"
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
                    Tạo mã QR nạp {CREDIT_PACKS[selectedPack].price.toLocaleString("vi-VN")}đ (+{CREDIT_PACKS[selectedPack].credits} credits)
                  </span>
                </>
              )}
            </button>
          </div>
        )}

        {/* STEP 2: QR Pending */}
        {status === "pending" && order && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col items-center bg-white rounded-2xl p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.qrUrl}
                alt={`Mã QR nạp Credit ${order.transferCode}`}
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
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-white cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/40 font-mono font-black voicestudio-cyan-text cursor-pointer"
                >
                  <span>{order.transferCode}</span>
                  {copiedField === "code" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs voicestudio-cyan-text font-semibold py-1">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Đang chờ chuyển khoản... (tự động cộng Credit sau 3–10 giây)</span>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Cần hỗ trợ? Nhắn Zalo{" "}
              <a
                href={CONTACT_INFO.hotline.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="voicestudio-cyan-text underline"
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
              Mã QR đã hết hạn (30 phút).
            </p>
            <button
              type="button"
              onClick={() => {
                setOrder(null);
                setStatus("choose");
              }}
              className="voicestudio-btn-cyan w-full px-5 py-3 rounded-xl font-black text-sm cursor-pointer"
            >
              Tạo mã QR mới
            </button>
          </div>
        )}

        {/* STEP 3: Success */}
        {status === "paid" && (
          <div className="mt-5 space-y-4 text-center">
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-5 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="text-lg font-black text-white">
                Đã cộng +{addedCredits} Credits thành công!
              </div>
              <div className="text-sm text-emerald-200">
                Số dư mới của bạn: <strong className="text-white">{newBalance} credits</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="voicestudio-btn-cyan w-full px-5 py-3.5 rounded-xl font-black text-sm cursor-pointer"
            >
              Tiếp tục sử dụng công cụ ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
