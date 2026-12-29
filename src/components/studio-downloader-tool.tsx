"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  Lock,
  Monitor,
  Music,
  Play,
  Search,
  Share2,
  Sparkles,
  TrendingUp,
  Unlock,
} from "lucide-react";
import type {
  DetectedPlatform,
  ResolvedVideoItem,
} from "@/app/api/studio-downloader/resolve/route";

type PlatformTab = DetectedPlatform;

interface ChannelSummary {
  username: string;
  author: string;
  avatar: string;
  profileUrl: string;
  totalScanned: number;
  hasMoreOnDesktop: boolean;
  totalViews: number;
  totalLikes: number;
  avgEngagement: number;
}

interface LockedTeaser {
  rank: number;
  viewCount: number;
  likeCount: number;
  duration: number;
}

type ResolveState =
  | { kind: "idle" }
  | { kind: "video"; item: ResolvedVideoItem }
  | {
      kind: "channel";
      channel: ChannelSummary;
      unlocked: boolean;
      unlockSource: string;
      previewLimit: number;
      items: ResolvedVideoItem[];
      lockedTeasers: LockedTeaser[];
    }
  | {
      kind: "desktop_handoff";
      platform: DetectedPlatform;
      targetKind: "video" | "channel";
      url: string;
      reason: string;
      preview?: {
        title: string;
        author: string;
        thumbnail: string;
      };
    };

const PLATFORM_TABS: {
  id: PlatformTab;
  label: string;
  badge: string;
  placeholder: string;
}[] = [
  {
    id: "tiktok",
    label: "TikTok",
    badge: "Web Free",
    placeholder: "Dán link video TikTok hoặc @username kênh (vd: @vtv24news)...",
  },
  {
    id: "douyin",
    label: "Douyin",
    badge: "Desktop",
    placeholder: "Dán link video / kênh Douyin (v.douyin.com hoặc douyin.com/video/...)",
  },
  {
    id: "rednote",
    label: "RedNote",
    badge: "Desktop",
    placeholder: "Dán link bài viết / kênh Xiaohongshu (xiaohongshu.com / xhslink.com)...",
  },
  {
    id: "facebook",
    label: "Facebook Fanpage",
    badge: "Desktop",
    placeholder: "Dán link Fanpage đối thủ hoặc link Reels / Video Facebook...",
  },
  {
    id: "instagram",
    label: "Instagram",
    badge: "Desktop",
    placeholder: "Dán link Instagram Reels / bài đăng hoặc profile...",
  },
  {
    id: "youtube",
    label: "YouTube",
    badge: "Hybrid",
    placeholder: "Dán link video YouTube / Shorts hoặc kênh @channel...",
  },
];

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function exportItemsToCsv(channelName: string, items: ResolvedVideoItem[]) {
  const headers = [
    "Hang_Viral",
    "Tieu_de",
    "Tac_gia",
    "Luot_xem",
    "Luot_thich",
    "Binh_luan",
    "Chia_se",
    "Ty_le_tuong_tac_%",
    "Thoi_luong_giay",
    "Ngay_dang",
    "Hashtags",
    "Link_goc",
    "Link_tai_khong_logo",
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = items.map((v, i) =>
    [
      i + 1,
      v.title,
      v.authorId ? `@${v.authorId}` : v.author,
      v.viewCount,
      v.likeCount,
      v.commentCount,
      v.shareCount,
      v.engagementRate,
      v.duration,
      v.createdAt ? new Date(v.createdAt).toLocaleDateString("vi-VN") : "",
      v.hashtags.map((h) => `#${h}`).join(" "),
      v.url,
      v.downloadUrlHd || v.downloadUrlSd,
    ]
      .map(escapeCsv)
      .join(","),
  );

  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `aimo-studio-viral-${channelName.replace(/[^a-zA-Z0-9_-]/g, "")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function StudioDownloaderTool({
  defaultPlatform = "tiktok",
  initialQuery = "",
}: {
  defaultPlatform?: PlatformTab;
  initialQuery?: string;
}) {
  const [activeTab, setActiveTab] = useState<PlatformTab>(defaultPlatform);
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [state, setState] = useState<ResolveState>({ kind: "idle" });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");

  const currentTabMeta =
    PLATFORM_TABS.find((t) => t.id === activeTab) ?? PLATFORM_TABS[0];

  const runResolve = useCallback(
    async (
      rawInput: string,
      opts?: { unlock?: boolean; key?: string; platform?: PlatformTab },
    ) => {
      const cleaned = rawInput.trim();
      if (!cleaned) {
        setError("Vui lòng dán đường dẫn video, kênh hoặc @username.");
        return;
      }

      if (opts?.unlock) {
        setUnlocking(true);
      } else {
        setLoading(true);
      }
      setError(null);
      setErrorCode(null);

      try {
        const res = await fetch("/api/studio-downloader/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: cleaned,
            platformHint: opts?.platform ?? activeTab,
            unlock: Boolean(opts?.unlock),
            licenseKey: opts?.key?.trim() || undefined,
          }),
        });
        const data = await res.json();

        if (!res.ok || !data.ok) {
          setError(data.error || "Không thể xử lý đường dẫn này.");
          setErrorCode(data.code || null);
          return;
        }

        if (data.wallet && typeof window !== "undefined") {
          window.postMessage(
            {
              type: "aimo-credit-updated",
              balance: data.wallet.balance,
              dailyImageLeft: data.wallet.dailyImageLeft,
              dailyVideoLeft: data.wallet.dailyVideoLeft,
            },
            window.location.origin,
          );
        }

        if (data.mode === "video" && data.item) {
          setActiveTab(data.item.platform || "tiktok");
          setState({ kind: "video", item: data.item });
        } else if (data.mode === "channel" && data.channel) {
          setActiveTab("tiktok");
          setState({
            kind: "channel",
            channel: data.channel,
            unlocked: Boolean(data.unlocked),
            unlockSource: data.unlockSource || "preview",
            previewLimit: data.previewLimit || 5,
            items: data.items || [],
            lockedTeasers: data.lockedTeasers || [],
          });
        } else if (data.mode === "desktop_handoff") {
          if (data.platform) setActiveTab(data.platform);
          setState({
            kind: "desktop_handoff",
            platform: data.platform,
            targetKind: data.kind || "video",
            url: data.url || cleaned,
            reason: data.reason || "",
            preview: data.preview,
          });
        }
      } catch {
        setError("Lỗi kết nối máy chủ. Vui lòng thử lại sau vài giây.");
      } finally {
        setLoading(false);
        setUnlocking(false);
      }
    },
    [activeTab],
  );

  // Auto-resolve shared report URL (?q=@username)
  useEffect(() => {
    if (initialQuery.trim()) {
      runResolve(initialQuery.trim(), { platform: defaultPlatform });
    }
    // Run only once on mount for shareable report links
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runResolve(query);
  }

  function copyText(id: string, text: string) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  }

  function handleShareReport(username: string) {
    if (typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/studio-downloader?q=${encodeURIComponent(
      `@${username}`,
    )}&tab=tiktok`;
    copyText("share-report", shareUrl);
  }

  return (
    <div className="space-y-6">
      {/* Main Interactive Workbench Card */}
      <div className="rounded-3xl bg-[#101420] border border-cyan-400/40 p-5 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.35)] space-y-5">
        {/* Platform Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {PLATFORM_TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-400/20"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                    tab.id === "tiktok"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={currentTabMeta.placeholder}
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#090d16] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="voicestudio-btn-cyan h-12 px-6 rounded-xl font-black text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 transition-all shadow-lg shadow-cyan-400/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang phân tích...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Tải / Soi Viral Ngay</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Example Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>Thử nhanh:</span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("tiktok");
                  setQuery("@vtv24news");
                  runResolve("@vtv24news", { platform: "tiktok" });
                }}
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-mono text-[11px] cursor-pointer transition-colors"
              >
                Soi kênh @vtv24news
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("tiktok");
                  setQuery("@khaby.lame");
                  runResolve("@khaby.lame", { platform: "tiktok" });
                }}
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 font-mono text-[11px] cursor-pointer transition-colors"
              >
                Soi kênh @khaby.lame
              </button>
            </div>
            <span className="text-[11px] text-emerald-300 font-semibold">
              Direct CDN · Không qua băng thông server · Miễn phí xem Top 5 Viral
            </span>
          </div>
        </form>

        {/* Error Banner */}
        {error && (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <p className="text-rose-200 font-semibold leading-relaxed">{error}</p>
            {errorCode === "unauthenticated" && (
              <Link
                href="/login?next=/studio-downloader"
                className="voicestudio-btn-cyan px-4 py-2 rounded-xl font-black text-xs shrink-0 text-center"
              >
                Đăng nhập nhận 7 Credits
              </Link>
            )}
            {errorCode === "insufficient_credits" && (
              <button
                type="button"
                onClick={() =>
                  window.postMessage(
                    { type: "aimo-open-topup" },
                    window.location.origin,
                  )
                }
                className="voicestudio-btn-cyan px-4 py-2 rounded-xl font-black text-xs shrink-0 cursor-pointer"
              >
                Nạp Credit ngay (từ 29k)
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── RESULT 1: SINGLE VIDEO DOWNLOAD CARD ───────────────────────────── */}
      {state.kind === "video" && (
        <div className="rounded-3xl bg-[#101420] border border-emerald-400/40 p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4">
              <div className="relative aspect-[9/14] max-h-80 mx-auto rounded-2xl overflow-hidden bg-[#090d16] border border-white/10">
                {state.item.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={state.item.thumbnail}
                    alt={state.item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                    <Play className="w-10 h-10" />
                  </div>
                )}
                {state.item.duration > 0 && (
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-mono font-bold">
                    {formatDuration(state.item.duration)}
                  </span>
                )}
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-extrabold uppercase">
                  TikTok HD Không Logo · Sẵn sàng tải
                </span>
                {state.item.authorId && (
                  <button
                    type="button"
                    onClick={() => {
                      const handle = `@${state.item.authorId}`;
                      setQuery(handle);
                      runResolve(handle, { platform: "tiktok" });
                    }}
                    className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] font-bold hover:bg-cyan-500/25 cursor-pointer"
                  >
                    Soi Top Viral kênh @{state.item.authorId} →
                  </button>
                )}
              </div>

              <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
                {state.item.title}
              </h3>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: "Lượt xem", value: formatCompact(state.item.viewCount) },
                  { label: "Lượt thích", value: formatCompact(state.item.likeCount) },
                  { label: "Bình luận", value: formatCompact(state.item.commentCount) },
                  { label: "Tương tác", value: `${state.item.engagementRate}%` },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl bg-white/[0.04] border border-white/10 p-3"
                  >
                    <div className="text-[11px] text-slate-400">{m.label}</div>
                    <div className="text-base font-black text-white mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Download Actions (Direct CDN — 0đ Server Bandwidth) */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {state.item.downloadUrlHd && (
                  <a
                    href={state.item.downloadUrlHd}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="voicestudio-btn-cyan inline-flex items-center gap-2 px-5 py-3 rounded-xl font-black text-sm shadow-lg shadow-cyan-400/20"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải Video HD Không Logo</span>
                  </a>
                )}
                {state.item.downloadUrlSd &&
                  state.item.downloadUrlSd !== state.item.downloadUrlHd && (
                    <a
                      href={state.item.downloadUrlSd}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="voicestudio-btn-emerald inline-flex items-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải Bản Chuẩn MP4</span>
                    </a>
                  )}
                {state.item.musicUrl && (
                  <a
                    href={state.item.musicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="mobileops-btn-dark inline-flex items-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs"
                  >
                    <Music className="w-4 h-4" />
                    <span>Tải Nhạc MP3</span>
                  </a>
                )}
              </div>

              {/* Photo Slideshow if applicable */}
              {state.item.images.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-cyan-300">
                    Album ảnh ({state.item.images.length} ảnh gốc không logo):
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {state.item.images.map((imgUrl, idx) => (
                      <a
                        key={imgUrl}
                        href={imgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-square rounded-xl overflow-hidden border border-white/10"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`Ảnh ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Hashtags */}
              {state.item.hashtags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {state.item.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[11px] text-slate-300 font-mono"
                    >
                      #{tag}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "hashtags",
                        state.item.hashtags.map((h) => `#${h}`).join(" "),
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 text-[11px] font-bold cursor-pointer"
                  >
                    {copiedId === "hashtags" ? (
                      <>
                        <Check className="w-3 h-3" /> Đã copy
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Hashtag
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── RESULT 2: CHANNEL VIRAL ANALYZER (TOP 5 FREE + UNLOCK ALL) ─────── */}
      {state.kind === "channel" && (
        <div className="rounded-3xl bg-[#101420] border border-cyan-400/40 p-5 sm:p-7 shadow-[0_20px_55px_rgba(0,0,0,0.35)] space-y-6">
          {/* Channel Header + Viral Loop Share Button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              {state.channel.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={state.channel.avatar}
                  alt={state.channel.author}
                  className="w-12 h-12 rounded-2xl object-cover border border-cyan-400/40"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-300 font-black">
                  @
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-white">
                    {state.channel.author}
                  </h3>
                  <span className="text-xs font-mono text-cyan-300">
                    @{state.channel.username}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Đã quét <strong className="text-white">{state.channel.totalScanned} video gần nhất</strong> ·
                  Xếp hạng từ cao xuống thấp theo lượt xem viral
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleShareReport(state.channel.username)}
                className="mobileops-btn-dark inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer"
              >
                {copiedId === "share-report" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Đã copy link báo cáo!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Chia sẻ báo cáo Viral</span>
                  </>
                )}
              </button>

              {state.unlocked && (
                <button
                  type="button"
                  onClick={() =>
                    exportItemsToCsv(state.channel.username, state.items)
                  }
                  className="voicestudio-btn-emerald inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-black cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Xuất Excel (.csv · {state.items.length} video)</span>
                </button>
              )}
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
              <div className="text-[11px] text-slate-400">Video đã quét</div>
              <div className="text-xl font-black text-white mt-0.5">
                {state.channel.totalScanned}
                {state.channel.hasMoreOnDesktop && (
                  <span className="text-xs font-semibold text-cyan-300">+</span>
                )}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
              <div className="text-[11px] text-slate-400">Tổng lượt xem</div>
              <div className="text-xl font-black voicestudio-cyan-text mt-0.5">
                {formatCompact(state.channel.totalViews)}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
              <div className="text-[11px] text-slate-400">Tổng lượt thích</div>
              <div className="text-xl font-black text-emerald-300 mt-0.5">
                {formatCompact(state.channel.totalLikes)}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
              <div className="text-[11px] text-slate-400">Tương tác TB</div>
              <div className="text-xl font-black text-amber-300 mt-0.5">
                {state.channel.avgEngagement}%
              </div>
            </div>
          </div>

          {/* Unlocked Video Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <TrendingUp className="w-4 h-4" />
                <span>
                  {state.unlocked
                    ? `Toàn bộ ${state.items.length} video viral (Đã mở khóa)`
                    : `Top ${state.items.length} video viral nhất (Miễn phí)`}
                </span>
              </div>
              {state.unlocked && (
                <span className="text-[11px] font-mono text-cyan-300">
                  {state.unlockSource === "license"
                    ? "Đã mở bằng License Pro"
                    : "Đã mở bằng Ví Credit"}
                </span>
              )}
            </div>

            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0b101b] overflow-hidden">
              {state.items.map((item, idx) => (
                <div
                  key={item.videoId || idx}
                  className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                        idx === 0
                          ? "bg-amber-400 text-slate-950"
                          : idx < 3
                            ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                            : "bg-white/10 text-slate-300"
                      }`}
                    >
                      #{idx + 1}
                    </span>

                    {item.thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnail}
                        alt=""
                        className="w-12 h-16 rounded-lg object-cover shrink-0 border border-white/10"
                      />
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug">
                        {item.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 font-mono">
                        <span className="text-cyan-300 font-bold">
                          👁 {formatCompact(item.viewCount)}
                        </span>
                        <span>♥ {formatCompact(item.likeCount)}</span>
                        <span>💬 {formatCompact(item.commentCount)}</span>
                        <span>↗ {formatCompact(item.shareCount)}</span>
                        <span className="text-emerald-300">
                          ER {item.engagementRate}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.downloadUrlHd && (
                      <a
                        href={item.downloadUrlHd}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="voicestudio-btn-cyan inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-black text-xs"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải HD</span>
                      </a>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Mở link gốc"
                        className="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Blurred Paywall Gate for Videos #6..#33 */}
          {!state.unlocked && state.lockedTeasers.length > 0 && (
            <div className="relative rounded-2xl border border-cyan-400/35 bg-[#0b101b] overflow-hidden">
              {/* Blurred fake-rows preview */}
              <div className="divide-y divide-white/10 select-none pointer-events-none blur-[5px] opacity-45">
                {state.lockedTeasers.slice(0, 4).map((t) => (
                  <div
                    key={t.rank}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-slate-300">
                        #{t.rank}
                      </span>
                      <div className="space-y-1.5">
                        <div className="h-3.5 w-52 sm:w-80 rounded bg-white/20" />
                        <div className="text-[11px] font-mono text-cyan-300">
                          👁 {formatCompact(t.viewCount)} · ♥{" "}
                          {formatCompact(t.likeCount)} ·{" "}
                          {formatDuration(t.duration)}
                        </div>
                      </div>
                    </div>
                    <div className="h-8 w-20 rounded-xl bg-cyan-400/30" />
                  </div>
                ))}
              </div>

              {/* Conversion Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b101b] via-[#0b101b]/90 to-[#0b101b]/65 flex flex-col items-center justify-center p-5 text-center space-y-3.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    Còn {state.lockedTeasers.length} video viral nữa &amp; File
                    Excel (.csv)
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-black text-white max-w-lg">
                  Mở khóa toàn bộ {state.channel.totalScanned} video viral của @
                  {state.channel.username} &amp; Xuất Excel 1 chạm
                </h4>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full max-w-lg justify-center">
                  <button
                    type="button"
                    disabled={unlocking}
                    onClick={() =>
                      runResolve(`@${state.channel.username}`, {
                        unlock: true,
                        platform: "tiktok",
                      })
                    }
                    className="voicestudio-btn-cyan inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black text-xs sm:text-sm cursor-pointer disabled:opacity-60"
                  >
                    {unlocking ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang mở khóa...</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>Mở khóa ngay (5 Credits)</span>
                      </>
                    )}
                  </button>

                  <Link
                    href="/products/studio-downloader"
                    className="mobileops-btn-dark inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs sm:text-sm"
                  >
                    <Monitor className="w-4 h-4" />
                    <span>Tải cả trăm video (Desktop Pro)</span>
                  </Link>
                </div>

                {/* Pro Key Unlock toggle */}
                <div className="pt-1">
                  {!showKeyInput ? (
                    <button
                      type="button"
                      onClick={() => setShowKeyInput(true)}
                      className="text-[11px] text-slate-300 hover:text-cyan-300 underline underline-offset-4 cursor-pointer"
                    >
                      Đã mua Key AI Mở Studio Pro? Nhập Key mở khóa miễn phí
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={licenseKey}
                        onChange={(e) => setLicenseKey(e.target.value)}
                        placeholder="SD-XXXX-XXXX-XXXX-XXXX"
                        className="h-9 px-3 rounded-lg bg-[#101420] border border-white/20 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        disabled={unlocking || !licenseKey.trim()}
                        onClick={() =>
                          runResolve(`@${state.channel.username}`, {
                            unlock: true,
                            key: licenseKey,
                            platform: "tiktok",
                          })
                        }
                        className="voicestudio-btn-emerald h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Mở bằng Key</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Branded Footer for Viral Report */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
              Báo cáo tạo bởi <strong className="text-white">AI Mở Studio</strong> · heyaimo.com/studio-downloader
            </span>
            <Link
              href="/products/studio-downloader"
              className="text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1"
            >
              Cần quét 200+ video &amp; tải hàng loạt? Dùng bản Desktop Pro{" "}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ── RESULT 3: HYBRID DESKTOP HANDOFF (DOUYIN / REDNOTE / FB / IG / YT) ─ */}
      {state.kind === "desktop_handoff" && (
        <div className="rounded-3xl bg-[#101420] border border-amber-400/40 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.35)] space-y-5">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {state.preview?.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={state.preview.thumbnail}
                alt={state.preview.title}
                className="w-full md:w-56 aspect-video rounded-2xl object-cover border border-white/15 shrink-0"
              />
            )}

            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase">
                  Đã nhận diện: {state.platform.toUpperCase()} ·{" "}
                  {state.targetKind === "channel"
                    ? "Kênh / Fanpage"
                    : "Video / Bài đăng"}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-bold">
                  Chạy bằng IP máy bạn · 0đ Proxy
                </span>
              </div>

              {state.preview?.title && (
                <h3 className="text-lg font-black text-white">
                  {state.preview.title}
                  {state.preview.author && (
                    <span className="block text-xs font-semibold text-slate-400 mt-1">
                      Kênh: {state.preview.author}
                    </span>
                  )}
                </h3>
              )}

              <p className="text-sm text-slate-300 leading-relaxed">
                {state.reason}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/products/studio-downloader"
                  className="voicestudio-btn-cyan inline-flex items-center gap-2 px-5 py-3 rounded-xl font-black text-sm shadow-lg shadow-cyan-400/20"
                >
                  <Monitor className="w-4 h-4" />
                  <span>Mở bằng AI Mở Studio Desktop (từ 129k)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => copyText("handoff-url", state.url)}
                  className="mobileops-btn-dark inline-flex items-center gap-2 px-4 py-3 rounded-xl border font-bold text-xs cursor-pointer"
                >
                  {copiedId === "handoff-url" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Đã copy link chuẩn</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy link để dán vào Desktop</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
