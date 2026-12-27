"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  X,
  Calculator,
  Briefcase,
  GraduationCap,
  Keyboard,
  Sparkles,
  ShieldCheck,
  Cpu,
  Layers,
  FileCode2,
  LayoutGrid,
  List,
  Receipt,
  Factory,
  Megaphone,
} from "lucide-react";
import type { HtmlAppWithManifest } from "@/lib/apps-manifest";
import type { AppSuiteKey } from "@/lib/apps-data";
import { SUITE_DEFINITIONS } from "@/lib/apps-data";
import { AppCard } from "./app-card";
import { useLocale } from "./locale-provider";
import { APP_SUITE_EN } from "@/lib/i18n";

interface Props {
  apps: HtmlAppWithManifest[];
  isLoggedIn?: boolean;
}

export function AppsClientView({ apps, isLoggedIn = false }: Props) {
  const { isEn } = useLocale();
  const [query, setQuery] = useState("");
  const [selectedSuite, setSelectedSuite] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [unlockedOrderIds, setUnlockedOrderIds] = useState<Record<string, string>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync coffee-unlocked apps from localStorage & live custom events
  useEffect(() => {
    const syncUnlocked = () => {
      try {
        const next: Record<string, string> = {};
        for (const app of apps) {
          const orderId = app.coffeePrice
            ? localStorage.getItem(`aimo_coffee_order_${app.slug}`)
            : null;
          if (orderId && orderId.trim()) {
            next[app.slug] = orderId.trim();
          }
        }
        setUnlockedOrderIds(next);
      } catch {}
    };

    syncUnlocked();
    window.addEventListener("aimo-coffee-unlocked", syncUnlocked);
    window.addEventListener("storage", syncUnlocked);
    return () => {
      window.removeEventListener("aimo-coffee-unlocked", syncUnlocked);
      window.removeEventListener("storage", syncUnlocked);
    };
  }, [apps]);

  // ⌘K / Ctrl+K keyboard shortcut to focus search input
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const suiteFilters = [
    { key: "all", label: "Tất cả công cụ", icon: Layers, count: apps.length },
    {
      key: "commercial",
      label: "Kinh doanh & Bán lẻ",
      icon: Calculator,
      count: apps.filter((a) => a.suite === "commercial").length,
    },
    {
      key: "finance",
      label: "Tài chính & Thuế",
      icon: Receipt,
      count: apps.filter((a) => a.suite === "finance").length,
    },
    {
      key: "production",
      label: "Sản xuất & Kho",
      icon: Factory,
      count: apps.filter((a) => a.suite === "production").length,
    },
    {
      key: "marketing",
      label: "Marketing",
      icon: Megaphone,
      count: apps.filter((a) => a.suite === "marketing").length,
    },
    {
      key: "governance",
      label: "Hợp đồng & Quản trị",
      icon: Briefcase,
      count: apps.filter((a) => a.suite === "governance").length,
    },
    {
      key: "education",
      label: "Giáo dục & Học tập",
      icon: GraduationCap,
      count: apps.filter((a) => a.suite === "education").length,
    },
    {
      key: "cognitive",
      label: "Kỹ năng & Tốc độ",
      icon: Keyboard,
      count: apps.filter((a) => a.suite === "cognitive").length,
    },
  ];

  const quickTags = [
    { label: "🛒 Tính lãi Shopee / TikTok", query: "lãi thật", suite: "commercial" },
    { label: "✨ Xóa Logo Ảnh & Video", query: "xóa logo", suite: "marketing" },
    { label: "🛡️ Xóa nhãn AI ảnh", query: "xóa nhãn ai", suite: "marketing" },
    { label: "💎 Finance360 Pro", query: "Finance360", suite: "finance" },
    { label: "💰 Dòng tiền 13 tuần", query: "dòng tiền", suite: "finance" },
    { label: "🧾 Bảng kê hóa đơn", query: "hóa đơn", suite: "finance" },
    { label: "🏭 Định mức BOM", query: "định mức", suite: "production" },
    { label: "📦 Vị trí kho", query: "vị trí hàng", suite: "production" },
    { label: "📢 Hiệu quả quảng cáo", query: "quảng cáo", suite: "marketing" },
    { label: "📑 Theo dõi hợp đồng", query: "hợp đồng", suite: "governance" },
    { label: "📐 Máy ra đề Toán Cấp 1", query: "toán cấp 1", suite: "education" },
    { label: "⚡ Giải Toán Cấp 2 BigInt", query: "toán cấp 2", suite: "education" },
    { label: "⌨️ Luyện gõ 10 ngón", query: "gõ 10 ngón", suite: "cognitive" },
  ];

  const featuredApps = useMemo(() => {
    return apps
      .filter((a) => a.isFeatured)
      .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));
  }, [apps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      const matchSuite = selectedSuite === "all" || app.suite === selectedSuite;
      if (!matchSuite) return false;
      if (!q) return true;

      const titleMatch = app.title.toLowerCase().includes(q);
      const summaryMatch = app.summary.toLowerCase().includes(q);
      const suiteMatch = app.suiteLabel.toLowerCase().includes(q);
      const engineMatch = app.engineSpec?.toLowerCase().includes(q) ?? false;
      const highlightsMatch = app.highlights.some((h) => h.toLowerCase().includes(q));

      return titleMatch || summaryMatch || suiteMatch || engineMatch || highlightsMatch;
    });
  }, [apps, query, selectedSuite]);

  // Group apps by category for thematic presentation
  const groupedApps = useMemo(() => {
    const groups: {
      suite: AppSuiteKey;
      title: string;
      desc: string;
      icon: typeof Calculator;
      apps: HtmlAppWithManifest[];
    }[] = [
      {
        suite: "commercial",
        title: "Kinh doanh & Bán lẻ (E-Commerce, F&B & B2B)",
        desc: "Bộ công cụ tính lãi ròng, chống bán lỗ trên sàn TMĐT, quản lý đơn hàng, F&B, spa và lập báo giá xuất Excel/PDF tức thì.",
        icon: Calculator,
        apps: filteredApps.filter((a) => a.suite === "commercial"),
      },
      {
        suite: "finance",
        title: "Tài chính, Kế toán & Nghĩa vụ Thuế",
        desc: "Hệ thống dự báo dòng tiền 13 tuần, quản lý công nợ, đối chiếu sao kê ngân hàng, bảng kê hóa đơn và quyết toán thuế.",
        icon: Receipt,
        apps: filteredApps.filter((a) => a.suite === "finance"),
      },
      {
        suite: "production",
        title: "Sản xuất, Mua hàng & Quản trị Kho vận",
        desc: "Định mức vật tư BOM, lệnh sản xuất phân xưởng, kế hoạch nguyên liệu, KCS chất lượng theo lô và quản trị kho FEFO.",
        icon: Factory,
        apps: filteredApps.filter((a) => a.suite === "production"),
      },
      {
        suite: "marketing",
        title: "Tiếp thị & Tăng trưởng (Marketing & Growth)",
        desc: "Đo lường hiệu quả quảng cáo ROAS đa kênh, lịch nội dung content, phễu tuyển sinh và quản trị mục tiêu OKR.",
        icon: Megaphone,
        apps: filteredApps.filter((a) => a.suite === "marketing"),
      },
      {
        suite: "governance",
        title: "Hợp đồng, Vận hành & Quản trị Doanh nghiệp",
        desc: "Theo dõi hợp đồng kinh tế, ngân sách năm, báo cáo quản trị CEO, quản lý tài sản cho thuê và nhật ký nhắc việc.",
        icon: Briefcase,
        apps: filteredApps.filter((a) => a.suite === "governance"),
      },
      {
        suite: "education",
        title: "Giáo dục & Thuật toán Toán học",
        desc: "Máy sinh đề thi A4 GDPT 2018, giải toán THCS BigInt, ôn tập ngoại ngữ và bộ công cụ quản lý trường học, trung tâm đào tạo.",
        icon: GraduationCap,
        apps: filteredApps.filter((a) => a.suite === "education"),
      },
      {
        suite: "cognitive",
        title: "Kỹ năng & Tốc độ làm việc",
        desc: "Ứng dụng rèn luyện công thái học bàn phím 10 ngón và gia tăng tốc độ gõ phím đạt chuẩn WPM.",
        icon: Keyboard,
        apps: filteredApps.filter((a) => a.suite === "cognitive"),
      },
    ];

    // If a specific suite is selected, only keep that group
    if (selectedSuite !== "all") {
      return groups.filter((g) => g.suite === selectedSuite && g.apps.length > 0);
    }
    return groups.filter((g) => g.apps.length > 0);
  }, [filteredApps, selectedSuite]);

  function getSuiteIcon(suite: AppSuiteKey) {
    switch (suite) {
      case "commercial":
        return Calculator;
      case "finance":
        return Receipt;
      case "production":
        return Factory;
      case "marketing":
        return Megaphone;
      case "governance":
        return Briefcase;
      case "education":
        return GraduationCap;
      case "cognitive":
        return Keyboard;
      default:
        return Cpu;
    }
  }

  return (
    <div className="space-y-12">
      {/* ── TẦNG 1: COMMAND CENTER (BỘ ĐIỀU HƯỚNG & TÌM KIẾM TRỰC QUAN) ────────── */}
      <div className="bg-[#101420]/90 backdrop-blur-md rounded-3xl border border-white/10/90 p-5 sm:p-6 shadow-xs space-y-4">
        {/* Thanh tìm kiếm toàn diện với ⌘K và Live Count */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#00e5ff] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Search tools by name, function, or subject (e.g. Profit, Cashflow, BOM, Math)..."
                : "Tìm kiếm công cụ theo tên, chức năng hoặc môn học (vd: Tính lãi đơn, Shopee, Báo giá, Toán cấp 1, BigInt...)..."
            }
            className="w-full pl-11 pr-32 sm:pr-36 py-3 rounded-2xl border border-white/10/90 text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:border-[#d4ff00] focus:ring-3 focus:ring-[#155EEF]/10 transition-all bg-[#101420] shadow-2xs"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 text-neutral-400 hover:text-slate-300 rounded-md transition-colors cursor-pointer"
                aria-label="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#00e5ff] bg-[#00e5ff]/10 border border-[#00e5ff]/30 rounded-lg">
              <Sparkles className="w-3 h-3 text-[#00e5ff]" />
              <span>{filteredApps.length} app</span>
            </span>
            <kbd className="hidden md:inline-flex items-center px-2 py-1 text-[10px] font-mono text-neutral-400 bg-white/5 border border-white/10 rounded-md">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Danh mục tất cả công cụ để người dùng thấy ngay & nhấn vô */}
        <div className="pt-2 border-t border-white/8 space-y-2.5">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <span className="font-extrabold text-slate-200 text-xs sm:text-sm flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#00e5ff]" />
              <span>
                {isEn
                  ? `Explore all ${apps.length} tools by category:`
                  : `Khám phá trọn bộ ${apps.length} công cụ theo chuyên ngành:`}
              </span>
            </span>
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <span>
                {isEn ? "Found " : "Tìm thấy "}
                <strong className="text-white font-bold">{filteredApps.length}</strong> / {apps.length}{" "}
                {isEn ? "tools" : "công cụ"}
              </span>
              {(query || selectedSuite !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedSuite("all");
                  }}
                  className="text-[#00e5ff] hover:underline font-bold cursor-pointer"
                >
                  {isEn ? "Reset" : "Đặt lại"}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSuite("all");
                setQuery("");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedSuite === "all" && !query
                  ? "bg-[#d4ff00] text-white shadow-xs"
                  : "bg-white/5 hover:bg-white/10/8/80 text-slate-300 border border-white/10/70"
              }`}
            >
              <span>{isEn ? "⚡ All tools" : "⚡ Tất cả công cụ"}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${selectedSuite === "all" && !query ? "bg-[#101420]/20 text-white" : "bg-white/8 text-slate-300"}`}>
                {apps.length}
              </span>
            </button>

            {suiteFilters.filter((t) => t.key !== "all").map((tab) => {
              const count = tab.count;
              if (count === 0) return null;
              const isSelected = selectedSuite === tab.key && !query;
              const SuiteIcon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setSelectedSuite(tab.key);
                    setQuery("");
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-[#d4ff00] text-white shadow-xs"
                      : "bg-white/5/90 hover:bg-white/10/8/80 text-slate-300 border border-white/10/70 hover:border-white/15"
                  }`}
                >
                  <SuiteIcon className="w-3.5 h-3.5" />
                  <span>{isEn ? APP_SUITE_EN[tab.key]?.label || tab.label : tab.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? "bg-[#101420]/20 text-white" : "bg-white/8 text-slate-300"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── TẦNG 2: SPOTLIGHT SHOWCASE (KHI Ở TAB ALL VÀ CHƯA TÌM KIẾM) ── */}
      {!query && selectedSuite === "all" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#d4ff00] animate-pulse" />
              <h2 className="text-sm font-extrabold tracking-wider text-white uppercase">
                {isEn ? "Spotlight · Featured Offline Tools" : "Spotlight · Công cụ trọng điểm nổi bật"}
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              {isEn ? "100% Offline · No Server" : "Offline 100% · Không Server"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredApps.slice(0, 4).map((app) => (
              <AppCard
                key={app.slug}
                app={app}
                variant="spotlight"
                isLoggedIn={isLoggedIn}
                unlockedOrderId={unlockedOrderIds[app.slug]}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── TẦNG 3: BỘ SƯU TẬP THEO CHỦ ĐỀ & CHẾ ĐỘ HIỂN THỊ (GRID / LIST) ── */}
      <section className="space-y-8">
        {/* Header bar with View Mode Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                {query
                  ? isEn
                    ? `Search results for: "${query}"`
                    : `Kết quả tìm kiếm cho: "${query}"`
                  : selectedSuite === "all"
                  ? isEn
                    ? `All ${apps.length} Tools & Apps by Topic`
                    : `Danh mục toàn bộ ${apps.length} công cụ & ứng dụng theo chủ đề`
                  : isEn
                  ? `Topic: ${APP_SUITE_EN[selectedSuite]?.label ?? SUITE_DEFINITIONS[selectedSuite as AppSuiteKey]?.label ?? selectedSuite}`
                  : `Chủ đề: ${SUITE_DEFINITIONS[selectedSuite as AppSuiteKey]?.label ?? selectedSuite}`}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEn
                ? "Every app runs 100% locally in your browser — no install, no external server tracking."
                : "Tất cả đều chạy độc lập 100% trong trình duyệt, không cài đặt, không gửi dữ liệu ra máy chủ ngoài."}
            </p>
          </div>

          {/* View Mode Toggle: Grid vs List */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10/70 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#101420] text-[#00e5ff] shadow-xs"
                  : "text-slate-500 hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? "Grid" : "Lưới thẻ"}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#101420] text-[#00e5ff] shadow-xs"
                  : "text-slate-500 hover:text-slate-200"
              }`}
            >
              <List className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? "List" : "Danh sách"}</span>
            </button>
          </div>
        </div>

        {/* THEMATIC GROUPS RENDERING */}
        {groupedApps.length > 0 ? (
          <div className="space-y-12">
            {groupedApps.map((group) => {
              const GroupIcon = group.icon;
              return (
                <div key={group.suite} className="space-y-5">
                  {/* Category Section Header Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-[#101420]/90 border border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#101420] border border-white/10 shadow-2xs flex items-center justify-center text-[#00e5ff] shrink-0">
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-white">
                          {isEn ? APP_SUITE_EN[group.suite]?.title || group.title : group.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {isEn ? APP_SUITE_EN[group.suite]?.desc || group.desc : group.desc}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-500 bg-[#101420] px-3 py-1 rounded-full border border-white/10 shrink-0 self-start sm:self-auto">
                      {group.apps.length} {isEn ? "apps" : "ứng dụng"}
                    </span>
                  </div>

                  {/* DISPLAY MODE: GRID VIEW */}
                  {viewMode === "grid" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {group.apps.map((app) => (
                        <AppCard
                          key={app.slug}
                          app={app}
                          variant="grid"
                          isLoggedIn={isLoggedIn}
                          unlockedOrderId={unlockedOrderIds[app.slug]}
                        />
                      ))}
                    </div>
                  ) : (
                    /* DISPLAY MODE: MATRIX LIST VIEW */
                    <div className="space-y-3">
                      {group.apps.map((app) => (
                        <AppCard
                          key={app.slug}
                          app={app}
                          variant="list"
                          isLoggedIn={isLoggedIn}
                          unlockedOrderId={unlockedOrderIds[app.slug]}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#101420] rounded-3xl border border-white/10/90 p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/5 text-neutral-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-200">
              Không tìm thấy công cụ phù hợp với từ khóa &ldquo;{query}&rdquo;
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Vui lòng thử tìm với từ khóa chung hơn hoặc chọn lại danh mục công cụ.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setSelectedSuite("all");
              }}
              className="px-4 py-2 rounded-xl bg-[#d4ff00] text-black text-xs font-bold hover:bg-[#b8e000] transition-colors cursor-pointer"
            >
              Xem tất cả {apps.length} công cụ
            </button>
          </div>
        )}
      </section>

      {/* ── TẦNG 4: ARCHITECTURE & ZERO-TELEMETRY GUARANTEE STRIP ────────── */}
      <section className="rounded-3xl border border-white/10/80 bg-linear-to-b from-neutral-50/80 to-white p-6 sm:p-8 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#00e5ff] uppercase tracking-wider">
              Kiến trúc thuật toán độc lập (Zero-Telemetry Architecture)
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              Tại sao công cụ của AI MỞ chạy hoàn toàn trên máy bạn?
            </h3>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Mỗi ứng dụng được đóng gói thành một file HTML duy nhất chứa toàn bộ mã nguồn, font chữ và động cơ toán học. Dữ liệu kinh doanh, ngân sách, học tập không gửi tới bất kỳ máy chủ nào. Khi mất mạng hay lưu trữ offline, phần mềm vẫn hoạt động trọn đời.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#101420] border border-white/10 text-xs font-medium text-slate-300 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Cục bộ 100%</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#101420] border border-white/10 text-xs font-medium text-slate-300 shadow-2xs">
              <FileCode2 className="w-4 h-4 text-[#00e5ff]" />
              <span>Single-File HTML</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
