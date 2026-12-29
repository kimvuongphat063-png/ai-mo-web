"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Coins,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  Monitor,
  Music,
  Play,
  Search,
  Share2,
  Trash2,
  TrendingUp,
  Unlock,
} from "lucide-react";
import type {
  DetectedPlatform,
  ResolvedVideoItem,
} from "@/app/api/studio-downloader/resolve/route";

type PlatformTab = DetectedPlatform;
type SortMode = "views" | "likes" | "engagement" | "newest";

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

interface HistoryEntry {
  id: string;
  query: string;
  label: string;
  platform: PlatformTab;
  kind: "video" | "channel" | "desktop";
  timestamp: number;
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

const HISTORY_KEY = "aimo_studio_web_history_v1";

const PLATFORM_TABS: {
  id: PlatformTab;
  label: string;
  badge: string;
  placeholder: string;
}[] = [
  {
    id: "tiktok",
    label: "TikTok",
    badge: "Web",
    placeholder: "Dán link video TikTok hoặc @username kênh (vd: @vtv24news)...",
  },
  {
    id: "douyin",
    label: "Douyin",
    badge: "Pro",
    placeholder: "Dán link video / kênh Douyin (v.douyin.com hoặc douyin.com/video/...)",
  },
  {
    id: "rednote",
    label: "Rednote",
    badge: "Pro",
    placeholder: "Dán link bài viết / kênh Xiaohongshu (xiaohongshu.com / xhslink.com)...",
  },
  {
    id: "instagram",
    label: "Instagram",
    badge: "Pro",
    placeholder: "Dán link Instagram Reels / bài đăng hoặc profile...",
  },
  {
    id: "facebook",
    label: "Facebook",
    badge: "Pro",
    placeholder: "Dán link Fanpage đối thủ hoặc link Reels / Video Facebook...",
  },
  {
    id: "youtube",
    label: "YouTube",
    badge: "Hybrid",
    placeholder: "Dán link video YouTube / Shorts hoặc kênh @channel...",
  },
];

function PlatformIcon({ id }: { id: PlatformTab }) {
  switch (id) {
    case "tiktok":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case "douyin":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M10 15a2 2 0 1 0 2-2V8.5a3.5 3.5 0 0 0 3.5 3.5" />
        </svg>
      );
    case "rednote":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
        </svg>
      );
    case "instagram":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function StudioBrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.25" fill="#1C1610" stroke="#F59E0B" strokeWidth="1.5" />
      <path d="M16 8.5V19M16 19L11.75 14.75M16 19L20.25 14.75" stroke="#F59E0B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 23.25H21.5" stroke="#F59E0B" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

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
  const [sortMode, setSortMode] = useState<SortMode>("views");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, 8));
      }
    } catch {
      // ignore
    }
  }, []);

  const pushHistory = useCallback((entry: Omit<HistoryEntry, "id" | "timestamp">) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.query !== entry.query);
      const next: HistoryEntry[] = [
        { ...entry, id: `${Date.now()}`, timestamp: Date.now() },
        ...filtered,
      ].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  }, []);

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
          const plt = (data.item.platform || "tiktok") as PlatformTab;
          setActiveTab(plt);
          setState({ kind: "video", item: data.item });
          pushHistory({
            query: cleaned,
            label: data.item.title || cleaned,
            platform: plt,
            kind: "video",
          });
        } else if (data.mode === "channel" && data.channel) {
          setActiveTab("tiktok");
          setSortMode("views");
          setState({
            kind: "channel",
            channel: data.channel,
            unlocked: Boolean(data.unlocked),
            unlockSource: data.unlockSource || "preview",
            previewLimit: data.previewLimit || 5,
            items: data.items || [],
            lockedTeasers: data.lockedTeasers || [],
          });
          pushHistory({
            query: `@${data.channel.username}`,
            label: `${data.channel.author} (@${data.channel.username})`,
            platform: "tiktok",
            kind: "channel",
          });
        } else if (data.mode === "desktop_handoff") {
          const plt = (data.platform || activeTab) as PlatformTab;
          setActiveTab(plt);
          setState({
            kind: "desktop_handoff",
            platform: plt,
            targetKind: data.kind || "video",
            url: data.url || cleaned,
            reason: data.reason || "",
            preview: data.preview,
          });
          pushHistory({
            query: cleaned,
            label: data.preview?.title || `${plt.toUpperCase()} · ${cleaned.slice(0, 42)}`,
            platform: plt,
            kind: "desktop",
          });
        }
      } catch {
        setError("Lỗi kết nối máy chủ. Vui lòng thử lại sau vài giây.");
      } finally {
        setLoading(false);
        setUnlocking(false);
      }
    },
    [activeTab, pushHistory],
  );

  useEffect(() => {
    if (initialQuery.trim()) {
      runResolve(initialQuery.trim(), { platform: defaultPlatform });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortedChannelItems = useMemo(() => {
    if (state.kind !== "channel") return [];
    const copy = [...state.items];
    if (sortMode === "likes") {
      copy.sort((a, b) => b.likeCount - a.likeCount);
    } else if (sortMode === "engagement") {
      copy.sort((a, b) => b.engagementRate - a.engagementRate);
    } else if (sortMode === "newest") {
      copy.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    } else {
      copy.sort((a, b) => b.viewCount - a.viewCount);
    }
    return copy;
  }, [state, sortMode]);

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        setQuery(text.trim());
      }
    } catch {
      // Clipboard API may require user gesture or HTTPS permission
    }
  }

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

  const statusText = loading
    ? "Đang phân tích đường dẫn..."
    : unlocking
      ? "Đang mở khóa toàn bộ dữ liệu..."
      : error
        ? "Có lỗi xảy ra"
        : state.kind === "video"
          ? "Đã tải xong thông tin video · Direct CDN"
          : state.kind === "channel"
            ? `Đã quét ${state.channel.totalScanned} video của @${state.channel.username}`
            : state.kind === "desktop_handoff"
              ? `Đã nhận diện ${state.platform.toUpperCase()} · Đề xuất AI Mở Studio Desktop`
              : "Sẵn sàng";

  return (
    <div className="studio-obsidian-shell rounded-2xl bg-[#12100e] border border-[#fff0e0]/15 shadow-[0_24px_64px_rgba(0,0,0,0.52)] overflow-hidden text-[#f5f2ee]">
      {/* ══════════════ DESKTOP-GRADE WORKBENCH SHELL ══════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-[232px_1fr] min-h-[560px]">
        {/* ── LEFT SIDEBAR (Warm Obsidian #161412) ── */}
        <aside className="bg-[#161412] border-b lg:border-b-0 lg:border-r border-[#fff0e0]/10 p-3.5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Brand Header */}
            <div className="flex items-center gap-2.5 px-1.5 pb-3.5 border-b border-[#fff0e0]/10">
              <StudioBrandMark size={32} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#f5f2ee] leading-tight">
                  AI Mở Studio
                </div>
                <div className="text-[11px] text-[#7e766e] truncate mt-0.5">
                  Media &amp; Channel Workbench
                </div>
              </div>
            </div>

            {/* Platform Navigation */}
            <div className="space-y-1.5">
              <div className="px-2 text-[11px] font-medium text-[#7e766e]">
                Nền tảng
              </div>
              <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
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
                      className={`relative shrink-0 flex items-center justify-between gap-2.5 h-9 px-2.5 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                        active
                          ? "bg-[#f99316]/16 text-[#f5f2ee] font-medium"
                          : "text-[#b5ada4] hover:bg-[#292521] hover:text-[#f5f2ee]"
                      }`}
                    >
                      {active && (
                        <span className="hidden lg:block absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#f99316]" />
                      )}
                      <span className="flex items-center gap-2.5">
                        <span className={active ? "text-[#f99316]" : "text-[#7e766e]"}>
                          <PlatformIcon id={tab.id} />
                        </span>
                        <span>{tab.label}</span>
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                          tab.id === "tiktok"
                            ? "bg-[#22c55e]/15 text-[#4ade80]"
                            : "bg-[#292521] text-[#b5ada4]"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* System Navigation (Desktop-like) */}
            <div className="hidden lg:block space-y-1.5 pt-2 border-t border-[#fff0e0]/10">
              <div className="px-2 text-[11px] font-medium text-[#7e766e]">
                Hệ thống
              </div>
              <button
                type="button"
                onClick={() =>
                  window.postMessage(
                    { type: "aimo-open-topup" },
                    window.location.origin,
                  )
                }
                className="w-full flex items-center justify-between gap-2 h-8.5 px-2.5 rounded-lg text-[13px] text-[#b5ada4] hover:bg-[#292521] hover:text-[#f5f2ee] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Coins className="w-4 h-4 text-[#f99316]" />
                  <span>Nạp Ví Credit</span>
                </span>
                <span className="text-[10px] font-mono text-[#7e766e]">29k</span>
              </button>
              <Link
                href="/products/studio-downloader"
                className="w-full flex items-center justify-between gap-2 h-8.5 px-2.5 rounded-lg text-[13px] text-[#b5ada4] hover:bg-[#292521] hover:text-[#f5f2ee] transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-[#f99316]" />
                  <span>Bản quyền Pro</span>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#f99316]/16 text-[#fbbf24] text-[10px] font-mono font-semibold">
                  PRO
                </span>
              </Link>
              <Link
                href="/products/studio-downloader#bang-gia"
                className="w-full flex items-center gap-2.5 h-8.5 px-2.5 rounded-lg text-[13px] text-[#b5ada4] hover:bg-[#292521] hover:text-[#f5f2ee] transition-colors"
              >
                <Monitor className="w-4 h-4 text-[#7e766e]" />
                <span>Tải bản Desktop</span>
              </Link>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="hidden lg:block pt-3 border-t border-[#fff0e0]/10">
            <Link
              href="/products/studio-downloader"
              className="w-full flex items-center justify-center gap-1.5 h-8.5 px-3 rounded-lg bg-[#201d1a] hover:bg-[#292521] border border-[#fff0e0]/10 text-xs font-medium text-[#b5ada4] hover:text-[#f5f2ee] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#f99316]" />
              <span>AI Mở Studio Desktop v1.3</span>
            </Link>
          </div>
        </aside>

        {/* ── RIGHT WORKSPACE ── */}
        <div className="flex flex-col min-w-0 bg-[#12100e]">
          {/* Top Command Bar */}
          <header className="bg-[#161412] border-b border-[#fff0e0]/10 p-3.5 sm:px-5">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 flex items-center bg-[#201d1a] border border-[#fff0e0]/12 focus-within:border-[#f99316] rounded-lg px-3 h-10 transition-colors">
                <Link2 className="w-4 h-4 text-[#7e766e] shrink-0 mr-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={currentTabMeta.placeholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="studio-cmd-input flex-1 min-w-0 bg-transparent text-[13px] text-[#f5f2ee] placeholder:text-[#7e766e] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="ml-2 px-2.5 py-1 rounded-md bg-[#292521] hover:bg-[#332e29] border border-[#fff0e0]/12 text-[11px] font-medium text-[#b5ada4] hover:text-[#f5f2ee] cursor-pointer shrink-0 transition-colors"
                >
                  Dán
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="studio-btn-amber h-10 px-5 rounded-lg font-bold text-[13px] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Phân tích</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Example Strip */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7e766e]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span>Thử nhanh:</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("tiktok");
                    setQuery("@vtv24news");
                    runResolve("@vtv24news", { platform: "tiktok" });
                  }}
                  className="px-2 py-0.5 rounded-md bg-[#201d1a] hover:bg-[#292521] border border-[#fff0e0]/10 text-[#b5ada4] hover:text-[#f5f2ee] font-mono cursor-pointer transition-colors"
                >
                  @vtv24news
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("tiktok");
                    setQuery("@khaby.lame");
                    runResolve("@khaby.lame", { platform: "tiktok" });
                  }}
                  className="px-2 py-0.5 rounded-md bg-[#201d1a] hover:bg-[#292521] border border-[#fff0e0]/10 text-[#b5ada4] hover:text-[#f5f2ee] font-mono cursor-pointer transition-colors"
                >
                  @khaby.lame
                </button>
              </div>
              <span className="text-[#b5ada4]">
                Direct CDN 0đ băng thông · Xem Top 5 Viral miễn phí
              </span>
            </div>
          </header>

          {/* Workspace Body */}
          <div className="flex-1 p-4 sm:p-5 space-y-4">
            {/* Error Banner */}
            {error && (
              <div className="rounded-xl bg-[#ef4444]/12 border border-[#ef4444]/35 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="text-[#fecaca] font-medium leading-relaxed">{error}</p>
                {errorCode === "unauthenticated" && (
                  <Link
                    href="/login?next=/studio-downloader"
                    className="studio-btn-amber px-3.5 py-2 rounded-lg font-bold text-xs shrink-0 text-center"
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
                    className="studio-btn-amber px-3.5 py-2 rounded-lg font-bold text-xs shrink-0 cursor-pointer"
                  >
                    Nạp Credit (từ 29k)
                  </button>
                )}
              </div>
            )}

            {/* ── STATE 0: IDLE INSPECTOR (Matches Desktop Empty State) ── */}
            {state.kind === "idle" && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <section className="xl:col-span-7 rounded-xl bg-[#201d1a] border border-[#fff0e0]/10 p-8 flex flex-col items-center justify-center text-center min-h-[280px] space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[#292521] border border-[#fff0e0]/12 flex items-center justify-center text-[#f99316]">
                    <Play className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h3 className="text-sm font-semibold text-[#f5f2ee]">
                      Chưa chọn nội dung
                    </h3>
                    <p className="text-xs text-[#b5ada4] leading-relaxed">
                      Dán đường dẫn video lẻ hoặc trang kênh, Fanpage vào thanh phía trên rồi bấm{" "}
                      <strong className="text-[#f99316]">Phân tích</strong> để tải HD không logo hoặc soi Top Viral.
                    </p>
                  </div>
                </section>

                {/* Recent History Panel (Mirrors Desktop "Tải xuống gần đây") */}
                <section className="xl:col-span-5 rounded-xl bg-[#201d1a] border border-[#fff0e0]/10 p-4 flex flex-col justify-between min-h-[280px]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#fff0e0]/10">
                      <h3 className="text-xs font-semibold text-[#f5f2ee] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#f99316]" />
                        <span>Phân tích gần đây</span>
                      </h3>
                      {history.length > 0 && (
                        <button
                          type="button"
                          onClick={clearHistory}
                          className="text-[11px] text-[#7e766e] hover:text-[#f5f2ee] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Xóa
                        </button>
                      )}
                    </div>

                    {history.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#7e766e]">
                        Chưa có phiên phân tích nào gần đây
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {history.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(h.platform);
                              setQuery(h.query);
                              runResolve(h.query, { platform: h.platform });
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg bg-[#292521]/70 hover:bg-[#332e29] border border-[#fff0e0]/8 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[#f5f2ee] truncate">
                                {h.label}
                              </div>
                              <div className="text-[10px] font-mono text-[#7e766e] uppercase">
                                {h.platform} · {h.kind === "channel" ? "Kênh" : "Video"}
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#f99316] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#fff0e0]/10 text-[11px] text-[#7e766e] flex items-center justify-between">
                    <span>Hỗ trợ 6 nền tảng trên Desktop Pro</span>
                    <Link
                      href="/products/studio-downloader"
                      className="text-[#f99316] hover:text-[#ffaa33] font-semibold"
                    >
                      Xem gói Pro →
                    </Link>
                  </div>
                </section>
              </div>
            )}

            {/* ── STATE 1: SINGLE VIDEO INSPECTOR ── */}
            {state.kind === "video" && (
              <div className="rounded-xl bg-[#201d1a] border border-[#fff0e0]/12 p-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  <div className="md:col-span-4">
                    <div className="relative aspect-[9/14] max-h-80 mx-auto rounded-xl overflow-hidden bg-[#12100e] border border-[#fff0e0]/12">
                      {state.item.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={state.item.thumbnail}
                          alt={state.item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#7e766e]">
                          <Play className="w-9 h-9" />
                        </div>
                      )}
                      {state.item.duration > 0 && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#12100e]/85 text-[#f5f2ee] text-[11px] font-mono font-medium">
                          {formatDuration(state.item.duration)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#4ade80] text-[11px] font-semibold">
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
                          className="px-2.5 py-0.5 rounded-md bg-[#f99316]/16 border border-[#f99316]/35 text-[#fbbf24] text-[11px] font-semibold hover:bg-[#f99316]/25 cursor-pointer"
                        >
                          Soi Top Viral @{state.item.authorId} →
                        </button>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#f5f2ee] leading-snug">
                      {state.item.title}
                    </h3>

                    {/* 4-cell Stat Grid (Matches Desktop video-stats) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: "Lượt xem", value: formatCompact(state.item.viewCount) },
                        { label: "Lượt thích", value: formatCompact(state.item.likeCount) },
                        { label: "Bình luận", value: formatCompact(state.item.commentCount) },
                        { label: "Tương tác", value: `${state.item.engagementRate}%` },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className="rounded-lg bg-[#292521] border border-[#fff0e0]/8 p-2.5"
                        >
                          <div className="text-[11px] text-[#7e766e]">{m.label}</div>
                          <div className="text-sm font-mono font-bold text-[#f5f2ee] mt-0.5">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {state.item.downloadUrlHd && (
                        <a
                          href={state.item.downloadUrlHd}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="studio-btn-amber inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs"
                        >
                          <Download className="w-4 h-4" />
                          <span>Tải Video HD Không Watermark</span>
                        </a>
                      )}
                      {state.item.downloadUrlSd &&
                        state.item.downloadUrlSd !== state.item.downloadUrlHd && (
                          <a
                            href={state.item.downloadUrlSd}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="studio-btn-surface inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border font-semibold text-xs"
                          >
                            <Download className="w-4 h-4" />
                            <span>Bản chuẩn MP4</span>
                          </a>
                        )}
                      {state.item.musicUrl && (
                        <a
                          href={state.item.musicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="studio-btn-surface inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border font-semibold text-xs"
                        >
                          <Music className="w-4 h-4 text-[#f99316]" />
                          <span>Tải Nhạc MP3</span>
                        </a>
                      )}
                    </div>

                    {/* Photo Slideshow */}
                    {state.item.images.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-semibold text-[#fbbf24]">
                          Album ảnh ({state.item.images.length} ảnh gốc không logo):
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                          {state.item.images.map((imgUrl, idx) => (
                            <a
                              key={imgUrl}
                              href={imgUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group relative aspect-square rounded-lg overflow-hidden border border-[#fff0e0]/12"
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
                            className="px-2 py-0.5 rounded bg-[#292521] text-[11px] text-[#b5ada4] font-mono"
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
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#f99316]/16 text-[#fbbf24] text-[11px] font-semibold cursor-pointer"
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

            {/* ── STATE 2: CHANNEL VIRAL ANALYZER ── */}
            {state.kind === "channel" && (
              <div className="space-y-4">
                {/* Channel Header & Toolbar */}
                <div className="rounded-xl bg-[#201d1a] border border-[#fff0e0]/12 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#fff0e0]/10">
                    <div className="flex items-center gap-3">
                      {state.channel.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={state.channel.avatar}
                          alt={state.channel.author}
                          className="w-11 h-11 rounded-xl object-cover border border-[#f99316]/40"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-[#f99316]/16 flex items-center justify-center text-[#f99316] font-bold">
                          @
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-[#f5f2ee]">
                            {state.channel.author}
                          </h3>
                          <span className="text-xs font-mono text-[#f99316]">
                            @{state.channel.username}
                          </span>
                        </div>
                        <p className="text-xs text-[#b5ada4] mt-0.5">
                          Quét được <strong className="text-[#f5f2ee]">{state.channel.totalScanned} video</strong> gần nhất
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={sortMode}
                        onChange={(e) => setSortMode(e.target.value as SortMode)}
                        aria-label="Sắp xếp video"
                        className="h-8.5 px-2.5 rounded-lg bg-[#292521] border border-[#fff0e0]/15 text-xs text-[#f5f2ee] focus:outline-none focus:border-[#f99316]"
                      >
                        <option value="views">Lượt xem cao nhất</option>
                        <option value="likes">Lượt thích cao nhất</option>
                        <option value="engagement">Tỷ lệ tương tác</option>
                        <option value="newest">Mới nhất</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleShareReport(state.channel.username)}
                        className="studio-btn-surface inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer"
                      >
                        {copiedId === "share-report" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                            <span>Đã copy link</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-[#f99316]" />
                            <span>Chia sẻ báo cáo</span>
                          </>
                        )}
                      </button>

                      {state.unlocked && (
                        <button
                          type="button"
                          onClick={() =>
                            exportItemsToCsv(state.channel.username, sortedChannelItems)
                          }
                          className="studio-btn-amber inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Xuất CSV ({sortedChannelItems.length})</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Summary KPI Cells */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-lg bg-[#292521] border border-[#fff0e0]/8 p-3">
                      <div className="text-[11px] text-[#7e766e]">Video đã quét</div>
                      <div className="text-lg font-mono font-bold text-[#f5f2ee] mt-0.5">
                        {state.channel.totalScanned}
                        {state.channel.hasMoreOnDesktop && (
                          <span className="text-xs text-[#f99316]">+</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#292521] border border-[#fff0e0]/8 p-3">
                      <div className="text-[11px] text-[#7e766e]">Tổng lượt xem</div>
                      <div className="text-lg font-mono font-bold text-[#f99316] mt-0.5">
                        {formatCompact(state.channel.totalViews)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#292521] border border-[#fff0e0]/8 p-3">
                      <div className="text-[11px] text-[#7e766e]">Tổng lượt thích</div>
                      <div className="text-lg font-mono font-bold text-[#4ade80] mt-0.5">
                        {formatCompact(state.channel.totalLikes)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#292521] border border-[#fff0e0]/8 p-3">
                      <div className="text-[11px] text-[#7e766e]">Tương tác TB</div>
                      <div className="text-lg font-mono font-bold text-[#fbbf24] mt-0.5">
                        {state.channel.avgEngagement}%
                      </div>
                    </div>
                  </div>

                  {/* Video List */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#f99316]">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {state.unlocked
                          ? `Toàn bộ ${sortedChannelItems.length} video (Đã mở khóa)`
                          : `Top ${sortedChannelItems.length} video viral nhất (Miễn phí)`}
                      </span>
                      {state.unlocked && (
                        <span className="text-[11px] font-mono text-[#4ade80]">
                          {state.unlockSource === "license"
                            ? "Mở bằng License Pro"
                            : "Mở bằng Ví Credit"}
                        </span>
                      )}
                    </div>

                    <div className="divide-y divide-[#fff0e0]/8 rounded-xl border border-[#fff0e0]/10 bg-[#161412] overflow-hidden">
                      {sortedChannelItems.map((item, idx) => (
                        <div
                          key={item.videoId || idx}
                          className="p-3 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-[#201d1a] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                                idx === 0
                                  ? "bg-[#f99316] text-[#141210]"
                                  : idx < 3
                                    ? "bg-[#f99316]/20 text-[#fbbf24] border border-[#f99316]/40"
                                    : "bg-[#292521] text-[#b5ada4]"
                              }`}
                            >
                              #{idx + 1}
                            </span>

                            {item.thumbnail && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.thumbnail}
                                alt=""
                                className="w-11 h-14 rounded-md object-cover shrink-0 border border-[#fff0e0]/10"
                              />
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-xs sm:text-[13px] font-medium text-[#f5f2ee] line-clamp-2 leading-snug">
                                {item.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#b5ada4] font-mono">
                                <span className="text-[#f99316] font-semibold">
                                  👁 {formatCompact(item.viewCount)}
                                </span>
                                <span>♥ {formatCompact(item.likeCount)}</span>
                                <span>💬 {formatCompact(item.commentCount)}</span>
                                <span>↗ {formatCompact(item.shareCount)}</span>
                                <span className="text-[#4ade80]">
                                  ER {item.engagementRate}%
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.downloadUrlHd && (
                              <a
                                href={item.downloadUrlHd}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                className="studio-btn-amber inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold text-xs"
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
                                className="w-8 h-8 rounded-lg bg-[#292521] hover:bg-[#332e29] border border-[#fff0e0]/12 flex items-center justify-center text-[#b5ada4] hover:text-[#f5f2ee]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Blurred Paywall Gate for #6..#33 */}
                  {!state.unlocked && state.lockedTeasers.length > 0 && (
                    <div className="relative rounded-xl border border-[#f99316]/35 bg-[#161412] overflow-hidden">
                      <div className="divide-y divide-[#fff0e0]/8 select-none pointer-events-none blur-[5px] opacity-40">
                        {state.lockedTeasers.slice(0, 4).map((t) => (
                          <div
                            key={t.rank}
                            className="p-3.5 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-md bg-[#292521] flex items-center justify-center text-xs font-mono text-[#b5ada4]">
                                #{t.rank}
                              </span>
                              <div className="space-y-1.5">
                                <div className="h-3 w-48 sm:w-72 rounded bg-[#fff0e0]/20" />
                                <div className="text-[11px] font-mono text-[#f99316]">
                                  👁 {formatCompact(t.viewCount)} · ♥{" "}
                                  {formatCompact(t.likeCount)} ·{" "}
                                  {formatDuration(t.duration)}
                                </div>
                              </div>
                            </div>
                            <div className="h-7 w-16 rounded-lg bg-[#f99316]/35" />
                          </div>
                        ))}
                      </div>

                      <div className="absolute inset-0 bg-gradient-to-t from-[#12100e] via-[#12100e]/92 to-[#12100e]/70 flex flex-col items-center justify-center p-5 text-center space-y-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f99316]/16 border border-[#f99316]/40 text-[#fbbf24] text-xs font-bold">
                          <Lock className="w-3.5 h-3.5" />
                          Còn {state.lockedTeasers.length} video viral nữa &amp; File CSV đối thủ
                        </span>

                        <h4 className="text-sm sm:text-base font-bold text-[#f5f2ee] max-w-md">
                          Mở khóa toàn bộ {state.channel.totalScanned} video của @
                          {state.channel.username} &amp; Xuất Excel (.csv)
                        </h4>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full max-w-md justify-center">
                          <button
                            type="button"
                            disabled={unlocking}
                            onClick={() =>
                              runResolve(`@${state.channel.username}`, {
                                unlock: true,
                                platform: "tiktok",
                              })
                            }
                            className="studio-btn-amber inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs cursor-pointer disabled:opacity-60"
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
                            className="studio-btn-surface inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-semibold text-xs"
                          >
                            <Monitor className="w-4 h-4 text-[#f99316]" />
                            <span>Tải cả kênh (Desktop Pro)</span>
                          </Link>
                        </div>

                        <div>
                          {!showKeyInput ? (
                            <button
                              type="button"
                              onClick={() => setShowKeyInput(true)}
                              className="text-[11px] text-[#b5ada4] hover:text-[#f99316] underline underline-offset-4 cursor-pointer"
                            >
                              Đã có Key AI Mở Studio Pro? Nhập để mở khóa miễn phí
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 mt-1">
                              <input
                                type="text"
                                value={licenseKey}
                                onChange={(e) => setLicenseKey(e.target.value)}
                                placeholder="SD-XXXX-XXXX-XXXX-XXXX"
                                className="h-8 px-2.5 rounded-lg bg-[#201d1a] border border-[#fff0e0]/18 text-xs font-mono text-[#f5f2ee] placeholder:text-[#7e766e] focus:outline-none focus:border-[#f99316]"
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
                                className="studio-btn-amber h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>Mở</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Branded Viral Report Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-[#7e766e]">
                    <span className="inline-flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-[#f99316]" />
                      Báo cáo bởi <strong className="text-[#f5f2ee]">AI Mở Studio</strong> · heyaimo.com/studio-downloader
                    </span>
                    <Link
                      href="/products/studio-downloader"
                      className="text-[#f99316] hover:text-[#ffaa33] font-semibold inline-flex items-center gap-1"
                    >
                      Quét 200+ video &amp; tải hàng loạt trên Desktop Pro{" "}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* ── STATE 3: DESKTOP HANDOFF (DOUYIN / REDNOTE / FB / IG / YT) ── */}
            {state.kind === "desktop_handoff" && (
              <div className="rounded-xl bg-[#201d1a] border border-[#f99316]/35 p-5 sm:p-6">
                <div className="flex flex-col md:flex-row gap-5 items-start">
                  {state.preview?.thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={state.preview.thumbnail}
                      alt={state.preview.title}
                      className="w-full md:w-56 aspect-video rounded-xl object-cover border border-[#fff0e0]/12 shrink-0"
                    />
                  )}

                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#f99316]/16 border border-[#f99316]/40 text-[#fbbf24] text-[11px] font-bold uppercase">
                        {state.platform.toUpperCase()} ·{" "}
                        {state.targetKind === "channel"
                          ? "Kênh / Fanpage"
                          : "Video / Bài đăng"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#4ade80] text-[11px] font-semibold">
                        Chạy bằng IP máy bạn · 0đ Proxy
                      </span>
                    </div>

                    {state.preview?.title && (
                      <h3 className="text-base font-bold text-[#f5f2ee]">
                        {state.preview.title}
                        {state.preview.author && (
                          <span className="block text-xs font-normal text-[#b5ada4] mt-0.5">
                            Kênh: {state.preview.author}
                          </span>
                        )}
                      </h3>
                    )}

                    <p className="text-xs sm:text-sm text-[#b5ada4] leading-relaxed">
                      {state.reason}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <Link
                        href="/products/studio-downloader"
                        className="studio-btn-amber inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-xs"
                      >
                        <Monitor className="w-4 h-4" />
                        <span>Mở bằng AI Mở Studio Desktop (từ 129k)</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => copyText("handoff-url", state.url)}
                        className="studio-btn-surface inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border font-semibold text-xs cursor-pointer"
                      >
                        {copiedId === "handoff-url" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                            <span>Đã copy link</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy link cho Desktop</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quiet Status Footer (Exact match to Desktop .status-bar) */}
          <footer className="bg-[#161412] border-t border-[#fff0e0]/10 px-4 py-2 flex items-center justify-between text-[11px] text-[#7e766e]">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  loading || unlocking
                    ? "bg-[#f99316] animate-pulse"
                    : error
                      ? "bg-[#ef4444]"
                      : "bg-[#22c55e]"
                }`}
              />
              <span className="truncate text-[#b5ada4]">{statusText}</span>
            </div>
            <div className="font-mono flex items-center gap-1.5 shrink-0">
              <span className="text-[#b5ada4]">AI Mở Studio</span>
              <span>/</span>
              <span>v1.3.0</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
