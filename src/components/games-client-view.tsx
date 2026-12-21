"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  X,
  Play,
  Maximize2,
  ArrowUpRight,
  Volume2,
  Gamepad2,
  Download,
  Lock,
} from "lucide-react";
import type { GameItem, CollectionItem } from "@/lib/games-data";
import { triggerCoffeePopup } from "./donate-coffee";
import { useLocale } from "./locale-provider";
import { GAME_EN_MAP } from "@/lib/i18n";

const COLLECTION_EN: Record<string, string> = {
  bo1: "Pack 1",
  bo2: "Pack 2",
  bo3: "Pack 3",
  bo4: "Pack 4",
  bo5: "Pack 5",
  them: "Featured",
  sdk: "10 SDK Games",
  mau: "Templates",
};

const GAME_CARD_THEMES: Record<
  string,
  { eyebrow: string; rightMeta: string; labelColor: string; btnBg: string }
> = {
  "co-ca-ngua": {
    eyebrow: "BÀN CỜ · ĐUA VỀ ĐÍCH",
    rightMeta: "2–4 người",
    labelColor: "#f59e0b",
    btnBg: "#fcd34d",
  },
  "kham-rang-ca-sau": {
    eyebrow: "GIA ĐÌNH · PHẢN XẠ",
    rightMeta: "Chơi theo lượt",
    labelColor: "#10b981",
    btnBg: "#6ee7b7",
  },
  "bau-cua-tom-ca": {
    eyebrow: "BÀN DÂN GIAN · MAY MẮN",
    rightMeta: "Chơi cùng bạn",
    labelColor: "#f97316",
    btnBg: "#fda481",
  },
  "lat-the-tri-nho": {
    eyebrow: "TRÍ NHỚ · TÌM CẶP",
    rightMeta: "1–2 người",
    labelColor: "#a855f7",
    btnBg: "#d8b4fe",
  },
  "schulte-focus": {
    eyebrow: "TẬP TRUNG · TỐC ĐỘ",
    rightMeta: "Thử thách cá nhân",
    labelColor: "#0ea5e9",
    btnBg: "#93c5fd",
  },
  "vong-quay-may-man": {
    eyebrow: "SỰ KIỆN · QUAY SỐ MAY MẮN",
    rightMeta: "Nhóm & Lớp học",
    labelColor: "#f43f5e",
    btnBg: "#fda4af",
  },
  "ban-trung-khung-long": {
    eyebrow: "BẮN BÓNG · GHÉP MÀU",
    rightMeta: "12 cấp độ",
    labelColor: "#84cc16",
    btnBg: "#a3e635",
  },
  "dao-vang": {
    eyebrow: "PHIÊU LƯU · KHO BÁU",
    rightMeta: "Chơi theo màn",
    labelColor: "#eab308",
    btnBg: "#fcd34d",
  },
  "ke-gia-mao": {
    eyebrow: "SUY LUẬN · KHÔNG GIAN",
    rightMeta: "4–8 người",
    labelColor: "#38bdf8",
    btnBg: "#7dd3fc",
  },
};

interface Props {
  games: GameItem[];
  collections: CollectionItem[];
  isLoggedIn?: boolean;
}

export function GamesClientView({ games, collections, isLoggedIn }: Props) {
  const { isEn } = useLocale();
  const [search, setSearch] = useState("");
  const [activeCollection, setActiveCollection] = useState<string>("all");
  const [activeModalGame, setActiveModalGame] = useState<GameItem | null>(null);

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModalGame(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter games based on collection and search
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchCol = activeCollection === "all" || game.collection === activeCollection;
      if (!matchCol) return false;

      if (!search.trim()) return true;
      const q = search.toLowerCase().trim();
      const matchTitle = game.title.toLowerCase().includes(q);
      const matchBlurb = game.blurb.toLowerCase().includes(q);
      const matchSlug = game.slug.toLowerCase().includes(q);
      return matchTitle || matchBlurb || matchSlug;
    });
  }, [games, activeCollection, search]);

  const collectionCounts = useMemo(() => {
    const counts: Record<string, number> = { all: games.length };
    games.forEach((g) => {
      counts[g.collection] = (counts[g.collection] || 0) + 1;
    });
    return counts;
  }, [games]);

  return (
    <div className="space-y-8" id="danh-sach-game">
      {/* ── FILTER & SEARCH TOOLBAR ────────────────────────────────────── */}
      <div className="bg-[#101420] rounded-3xl border border-white/10/90 p-4 sm:p-6 shadow-xs space-y-4">
        {/* Search Bar & Quick Count */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isEn
                  ? "Search by game name or skill (e.g. ludo, math, typing)..."
                  : "Tìm theo tên trò chơi, kỹ năng (ví dụ: cờ, toán, từ vựng)..."
              }
              aria-label={isEn ? "Search games" : "Tìm kiếm trò chơi"}
              className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-[#0d1420] hover:bg-white/10/5/70 focus:bg-[#101420] text-white placeholder:text-slate-500 rounded-2xl border border-white/10 focus:border-[#d4ff00] focus:ring-2 focus:ring-[#d4ff00]/15 outline-none transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Xóa tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-slate-300 text-xs font-bold p-1"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 shrink-0 self-end sm:self-center">
            <Gamepad2 className="w-4 h-4 text-[#d4ff00]" />
            <span>
              {isEn ? "Showing " : "Hiển thị "}
              <strong className="text-white">{filteredGames.length}</strong> / {games.length}{" "}
              {isEn ? "games" : "game"}
            </span>
          </div>
        </div>

        {/* Collections Tab Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <button
            type="button"
            onClick={() => setActiveCollection("all")}
            className={`px-3.5 py-1.5 rounded-full font-bold transition-all shrink-0 flex items-center gap-1.5 ${
              activeCollection === "all" ? "bg-[#d946ef] text-white shadow-[0_0_15px_rgba(217,70,239,0.4)]"
                : "bg-white/5 text-slate-400 hover:bg-white/10/8/80 hover:text-white"
            }`}
          >
            <span>{isEn ? "All" : "Tất cả"}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeCollection === "all" ? "bg-[#101420]/20 text-white" : "bg-white/8 text-slate-300"
              }`}
            >
              {collectionCounts.all}
            </span>
          </button>

          {collections.map((col) => {
            const isSelected = activeCollection === col.id;
            const count = collectionCounts[col.id] || 0;
            if (count === 0) return null;

            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setActiveCollection(col.id)}
                className={`px-3.5 py-1.5 rounded-full font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  isSelected ? "bg-[#d946ef] text-white shadow-[0_0_15px_rgba(217,70,239,0.4)]"
                    : "bg-white/5 text-slate-400 hover:bg-white/10/8/80 hover:text-white"
                }`}
              >
                <span>{isEn ? COLLECTION_EN[col.id] || col.name : col.name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isSelected ? "bg-[#101420]/20 text-white" : "bg-white/8 text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── GAMES GRID ─────────────────────────────────────────────────── */}
      {filteredGames.length === 0 ? (
        <div className="bg-[#101420] rounded-3xl border border-white/10 p-12 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/5 text-neutral-400 flex items-center justify-center">
            <Search className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Không tìm thấy trò chơi phù hợp</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Thử tìm với từ khóa khác hoặc xóa bộ lọc để hiển thị toàn bộ 65 game trong kho.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveCollection("all");
            }}
            className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
          >
            Xem toàn bộ 65 game
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {filteredGames.map((game) => {
            const playUrl = `/games/play.html?g=${encodeURIComponent(game.slug)}${isEn ? "&lang=en" : ""}`;
            const iconUrl = `/games/${game.icon}`;
            const collectionName =
              collections.find((c) => c.id === game.collection)?.name || "Mini Game";
            const enGame = isEn ? GAME_EN_MAP[game.slug] : undefined;
            const displayTitle = enGame?.title || game.title;
            const displayBlurb = enGame?.blurb || game.blurb;
            const baseTheme = GAME_CARD_THEMES[game.slug] || {
              eyebrow: `${(isEn ? COLLECTION_EN[game.collection] || collectionName : collectionName).toUpperCase()} · ${isEn ? "BRAIN" : "TRÍ TUỆ"}`,
              rightMeta: isEn ? `Ages: ${game.ages || "All"}` : game.ages ? `Độ tuổi: ${game.ages}` : "Mọi lứa tuổi",
              labelColor: "#c084fc",
              btnBg: "#e9d5ff",
            };
            const theme = enGame
              ? { ...baseTheme, eyebrow: enGame.eyebrow, rightMeta: enGame.rightMeta }
              : baseTheme;

            return (
              <div
                key={game.slug}
                className={`group bg-[#101420] rounded-2xl sm:rounded-3xl border ${
                  game.featured
                    ? "border-[#d946ef]/45 shadow-[0_0_24px_rgba(217,70,239,0.14)]"
                    : "border-white/10 hover:border-[#d946ef]/45 hover:shadow-[0_8px_28px_rgba(217,70,239,0.12)]"
                } p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5`}
              >
                <div className="flex items-start gap-3.5 sm:gap-5">
                  {/* Left: Large Circular 3D Game Icon */}
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#0b101b] border border-white/15 shrink-0 shadow-md group-hover:scale-105 transition-transform">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={iconUrl}
                      alt={game.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  {/* Right: Meta + Title + Description + Actions */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10.5px] sm:text-[11px] font-extrabold tracking-wider uppercase truncate"
                        style={{ color: theme.labelColor }}
                      >
                        {theme.eyebrow}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 shrink-0">
                        {theme.rightMeta}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base sm:text-[17px] font-black text-white leading-snug truncate">
                        {displayTitle}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 min-h-[32px]">
                        {displayBlurb}
                      </p>
                    </div>

                    {/* Play CTA + Popout */}
                    <div className="flex items-center gap-2 pt-0.5">
                      {game.slug === "schulte-focus" ? (
                        <Link
                          href="/games/schulte"
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all hover:brightness-105 active:scale-95 shadow-xs cursor-pointer"
                          style={{ backgroundColor: theme.btnBg, color: "#0f172a" }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span style={{ color: "#0f172a" }}>{isEn ? "Play now" : "Chơi ngay"}</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveModalGame(game)}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all hover:brightness-105 active:scale-95 shadow-xs cursor-pointer"
                          style={{ backgroundColor: theme.btnBg, color: "#0f172a" }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span style={{ color: "#0f172a" }}>{isEn ? "Play now" : "Chơi ngay"}</span>
                        </button>
                      )}

                      <a
                        href={playUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Mở toàn màn hình trong tab mới"
                        aria-label={`Mở ${game.title} toàn màn hình`}
                        className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10 transition-colors flex items-center justify-center shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>

                    {/* Subtle Download Line */}
                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <a
                        href={
                          isLoggedIn
                            ? `/api/games/${game.slug}/download`
                            : `/login?next=${encodeURIComponent("/games")}`
                        }
                        onClick={() => {
                          if (isLoggedIn) {
                            triggerCoffeePopup("download");
                          }
                        }}
                        title={
                          isLoggedIn
                            ? `Tải game offline ${game.slug}.zip về máy`
                            : "Đăng nhập để tải game (.zip)"
                        }
                        className="inline-flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 transition-colors"
                      >
                        {isLoggedIn ? (
                          <Download className="w-3 h-3 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                        )}
                        <span>
                          {isLoggedIn
                            ? isEn
                              ? "Download (.zip)"
                              : "Tải game (.zip)"
                            : isEn
                              ? "Downloadable"
                              : "Có thể tải game"}{" "}
                          ·{" "}
                          <strong className="text-emerald-400 font-bold">
                            {isEn ? "Free" : "Miễn phí"}
                          </strong>
                        </span>
                      </a>

                      {game.voice && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                          <Volume2 className="w-3 h-3" />
                          {isEn ? "AI Voice" : "Giọng nói AI"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── IN-PAGE GAME MODAL PLAYER ───────────────────────────────────── */}
      {activeModalGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModalGame.title}
          className="fixed inset-0 z-50 bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-150"
        >
          <div className="relative w-full max-w-5xl h-[92vh] sm:h-[88vh] bg-neutral-900 rounded-3xl overflow-hidden flex flex-col border border-neutral-700/80 shadow-2xl">
            {/* Modal Top Control Bar */}
            <div className="bg-neutral-900 border-b border-neutral-800 px-4 py-3 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-sm sm:text-base font-extrabold text-white truncate max-w-xs sm:max-w-md">
                  {activeModalGame.title}
                </h3>
                <span className="hidden sm:inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                  {activeModalGame.ages ? `Độ tuổi ${activeModalGame.ages}` : "Game trí tuệ"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={isLoggedIn ? `/api/games/${activeModalGame.slug}/download` : `/login?next=${encodeURIComponent("/games")}`}
                  onClick={() => {
                    if (isLoggedIn) {
                      triggerCoffeePopup("download");
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                    isLoggedIn
                      ? "bg-emerald-600 hover:bg-emerald-500 !text-white"
                      : "bg-amber-500 hover:bg-amber-400 !text-white"
                  }`}
                  title={isLoggedIn ? "Tải trọn bộ game offline (.zip)" : "Đăng nhập để tải game"}
                >
                  {isLoggedIn ? (
                    <Download className="w-3.5 h-3.5 !text-white" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 !text-white" />
                  )}
                  <span className="hidden sm:inline !text-white">Tải về (.zip)</span>
                </a>

                <a
                  href={`/games/play.html?g=${encodeURIComponent(activeModalGame.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 transition-colors"
                  title="Mở toàn màn hình trong tab mới"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Toàn màn hình</span>
                </a>

                <button
                  type="button"
                  onClick={() => setActiveModalGame(null)}
                  className="p-1.5 rounded-xl bg-neutral-800 hover:bg-red-500/20 hover:text-red-400 text-neutral-400 transition-colors cursor-pointer"
                  aria-label="Đóng cửa sổ chơi game"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Game Frame */}
            <div className="relative flex-1 bg-[#101420] overflow-hidden">
              <iframe
                src={`/games/play.html?g=${encodeURIComponent(activeModalGame.slug)}`}
                title={activeModalGame.title}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
