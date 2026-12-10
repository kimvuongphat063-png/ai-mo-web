"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  Cpu,
  Download,
  Factory,
  GraduationCap,
  Keyboard,
  Lock,
  Megaphone,
  Play,
  Receipt,
} from "lucide-react";
import type { AppSuiteKey } from "@/lib/apps-data";
import type { HtmlAppWithManifest } from "@/lib/apps-manifest";
import { triggerCoffeePopup } from "./donate-coffee";

export interface AppSuiteVisual {
  accentHex: string;
  btnBg: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
  icon: typeof Calculator;
}

export const SUITE_VISUALS: Record<AppSuiteKey, AppSuiteVisual> = {
  commercial: {
    accentHex: "#10b981",
    btnBg: "#6ee7b7",
    softBgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    textClass: "text-emerald-400",
    icon: Calculator,
  },
  finance: {
    accentHex: "#0ea5e9",
    btnBg: "#7dd3fc",
    softBgClass: "bg-sky-500/10",
    borderClass: "border-sky-500/30",
    textClass: "text-sky-400",
    icon: Receipt,
  },
  production: {
    accentHex: "#f59e0b",
    btnBg: "#fcd34d",
    softBgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/30",
    textClass: "text-amber-400",
    icon: Factory,
  },
  marketing: {
    accentHex: "#ec4899",
    btnBg: "#f9a8d4",
    softBgClass: "bg-pink-500/10",
    borderClass: "border-pink-500/30",
    textClass: "text-pink-400",
    icon: Megaphone,
  },
  governance: {
    accentHex: "#8b5cf6",
    btnBg: "#c4b5fd",
    softBgClass: "bg-violet-500/10",
    borderClass: "border-violet-500/30",
    textClass: "text-violet-400",
    icon: Briefcase,
  },
  education: {
    accentHex: "#3b82f6",
    btnBg: "#93c5fd",
    softBgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/30",
    textClass: "text-blue-400",
    icon: GraduationCap,
  },
  cognitive: {
    accentHex: "#06b6d4",
    btnBg: "#67e8f9",
    softBgClass: "bg-cyan-500/10",
    borderClass: "border-cyan-500/30",
    textClass: "text-cyan-400",
    icon: Keyboard,
  },
};

export const REAL_SPOTLIGHT_PREVIEWS: Record<string, string> = {
  "lai-that-tung-don": "/images/apps-preview/lai-that-tung-don.png",
  "nhip-marketing-2027": "/images/apps-preview/nhip-marketing-2027.png",
  "bac-si-camp-fmp": "/images/apps-preview/bac-si-camp-fmp.png",
};

function getAppSpecificIcon(app: HtmlAppWithManifest) {
  const slug = app.slug.toLowerCase();
  if (slug.includes("toan") || slug.includes("math")) return GraduationCap;
  if (slug.includes("go-10-ngon") || slug.includes("typing") || slug.includes("keyboard")) return Keyboard;
  if (slug.includes("lai-that") || slug.includes("gia-ban") || slug.includes("calc")) return Calculator;
  if (slug.includes("bao-gia") || slug.includes("hoa-don") || slug.includes("invoice") || slug.includes("sao-ke")) return Receipt;
  if (slug.includes("kho") || slug.includes("san-xuat") || slug.includes("bom") || slug.includes("fefo")) return Factory;
  if (slug.includes("quang-cao") || slug.includes("marketing") || slug.includes("content") || slug.includes("camp")) return Megaphone;
  if (slug.includes("hop-dong") || slug.includes("quan-tri") || slug.includes("sop") || slug.includes("dai-ly")) return Briefcase;
  return SUITE_VISUALS[app.suite]?.icon || Cpu;
}

/** Content-driven mini UI illustration tailored to each app's suite & real highlights */
function SuiteMiniIllustration({
  app,
  accentHex,
}: {
  app: HtmlAppWithManifest;
  accentHex: string;
}) {
  const Icon = getAppSpecificIcon(app);
  const firstHighlight = app.highlights[0] || app.summary;

  return (
    <div
      className="relative rounded-xl border border-white/10 bg-[#0b101b]/90 p-3 overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at 92% 15%, ${accentHex}22, transparent 58%)`,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentHex}24`, color: accentHex }}
          >
            <Icon className="w-4 h-4" />
          </span>
          <span className="text-[11px] font-mono text-slate-300 truncate">
            {app.engineSpec || app.suiteLabel}
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400 shrink-0">
          {app.fileSizeFormatted}
        </span>
      </div>

      {/* Domain-specific schematic motif (non-fake, structural visual) */}
      <div className="flex items-center gap-2.5">
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-200 truncate">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: accentHex }}
            />
            <span className="truncate">{firstHighlight}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="h-1.5 rounded-full w-1/2 opacity-80"
              style={{ backgroundColor: accentHex }}
            />
            <span className="h-1.5 rounded-full w-1/4 bg-white/15" />
            <span className="h-1.5 rounded-full w-1/6 bg-white/10" />
          </div>
        </div>

        <svg
          width="42"
          height="26"
          viewBox="0 0 42 26"
          fill="none"
          aria-hidden="true"
          className="shrink-0 opacity-85"
        >
          {app.suite === "finance" || app.suite === "marketing" ? (
            <path
              d="M2 22 L11 16 L19 18 L29 8 L40 4"
              stroke={accentHex}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : app.suite === "production" || app.suite === "governance" ? (
            <>
              <rect x="2" y="4" width="38" height="4" rx="2" fill={accentHex} fillOpacity="0.85" />
              <rect x="2" y="11" width="28" height="4" rx="2" fill="#94a3b8" fillOpacity="0.45" />
              <rect x="2" y="18" width="33" height="4" rx="2" fill="#94a3b8" fillOpacity="0.3" />
            </>
          ) : (
            <>
              <rect x="4" y="13" width="6" height="10" rx="2" fill={accentHex} fillOpacity="0.55" />
              <rect x="13" y="8" width="6" height="15" rx="2" fill={accentHex} fillOpacity="0.8" />
              <rect x="22" y="11" width="6" height="12" rx="2" fill={accentHex} fillOpacity="0.65" />
              <rect x="31" y="4" width="6" height="19" rx="2" fill={accentHex} />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

function AppDownloadAction({
  app,
  isLoggedIn,
  unlockedOrderId,
  compact = false,
}: {
  app: HtmlAppWithManifest;
  isLoggedIn: boolean;
  unlockedOrderId?: string;
  compact?: boolean;
}) {
  if (app.coffeePrice && app.coffeePrice > 0) {
    if (unlockedOrderId) {
      return (
        <a
          href={`/api/apps/${app.slug}/download?orderId=${encodeURIComponent(unlockedOrderId)}`}
          download={app.fileName}
          data-skip-coffee-popup="true"
          className={`${compact ? "py-2 px-3" : "py-2.5 px-3.5"} rounded-xl border text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer bg-emerald-100 hover:bg-emerald-200 border-emerald-300 shrink-0`}
          style={{ color: "#0f172a" }}
          title={`Tải lại file ${app.fileName} về máy`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" style={{ color: "#0f172a" }} />
          <span style={{ color: "#0f172a" }}>Tải lại</span>
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() =>
          triggerCoffeePopup({
            reason: "coffee-unlock",
            appSlug: app.slug,
            appTitle: app.title,
            amount: app.coffeePrice,
          })
        }
        className={`${compact ? "py-2 px-3" : "py-2.5 px-3.5"} rounded-xl border text-xs font-black transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer bg-amber-300 hover:bg-amber-400 border-amber-500/80 shrink-0`}
        style={{ color: "#0f172a" }}
        title={`Mời ly cà phê ${Math.round(app.coffeePrice / 1000)}k để tải file Offline`}
      >
        <span style={{ color: "#0f172a" }}>
          ☕ {Math.round(app.coffeePrice / 1000)}k
        </span>
      </button>
    );
  }

  return (
    <a
      href={isLoggedIn ? `/api/apps/${app.slug}/download` : `/login?next=/apps/${app.slug}`}
      onClick={() => {
        if (isLoggedIn) {
          triggerCoffeePopup("download");
        }
      }}
      className={`${compact ? "py-2 px-3" : "py-2.5 px-3.5"} rounded-xl border text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
        isLoggedIn
          ? "bg-emerald-100 hover:bg-emerald-200 border-emerald-300"
          : "bg-[#fef9c3] hover:bg-[#fef08a] border-amber-300"
      }`}
      style={{ color: "#0f172a" }}
      title={isLoggedIn ? `Tải file ${app.fileName} về máy` : "Đăng nhập để tải file"}
    >
      {isLoggedIn ? (
        <Download className="w-3.5 h-3.5 shrink-0" style={{ color: "#0f172a" }} />
      ) : (
        <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: "#0f172a" }} />
      )}
      <span style={{ color: "#0f172a" }}>{isLoggedIn ? "Tải file" : "Tải file"}</span>
    </a>
  );
}

export function AppCard({
  app,
  variant = "grid",
  isLoggedIn = false,
  unlockedOrderId,
}: {
  app: HtmlAppWithManifest;
  variant?: "spotlight" | "grid" | "list";
  isLoggedIn?: boolean;
  unlockedOrderId?: string;
}) {
  const visual = SUITE_VISUALS[app.suite] || SUITE_VISUALS.commercial;
  const Icon = getAppSpecificIcon(app);
  const realPreviewSrc = REAL_SPOTLIGHT_PREVIEWS[app.slug];

  if (variant === "spotlight") {
    return (
      <article className="group bg-[#101420] rounded-3xl border border-white/10 hover:border-white/25 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-lg">
        {/* Unified 16:10 Browser Window Preview */}
        <div className="dark-surface-preserve p-3 pb-0">
          <div className="rounded-2xl border border-white/10 bg-[#090d16] overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-[#0d121f]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-rose-400/90" />
                <span className="w-2 h-2 rounded-full bg-amber-400/90" />
                <span className="w-2 h-2 rounded-full bg-emerald-400/90" />
                <span className="ml-1.5 text-[10.5px] font-mono text-slate-400 truncate">
                  {app.slug}.heyaimo.local
                </span>
              </div>
              {app.badge && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0"
                  style={{
                    color: visual.accentHex,
                    borderColor: `${visual.accentHex}55`,
                    backgroundColor: `${visual.accentHex}18`,
                  }}
                >
                  {app.badge}
                </span>
              )}
            </div>

            <div className="relative aspect-[16/10] w-full bg-[#0b101b] overflow-hidden">
              {realPreviewSrc ? (
                <Image
                  src={realPreviewSrc}
                  alt={`Giao diện thật của ${app.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 p-4 flex flex-col justify-between bg-[#0b101b]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 truncate">
                      <Icon className="w-4 h-4 shrink-0" style={{ color: visual.accentHex }} />
                      <span className="truncate">{app.title}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      Chưa có ảnh chụp
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {app.highlights.slice(0, 2).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: visual.accentHex }}
                        />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Spotlight Content */}
        <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className="font-extrabold uppercase tracking-wider truncate"
                style={{ color: visual.accentHex }}
              >
                {app.suiteLabel}
              </span>
              <span className="font-mono text-slate-400 shrink-0">
                Offline · {app.fileSizeFormatted}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              <Link href={`/apps/${app.slug}`} className="hover:opacity-90 transition-opacity">
                {app.title}
              </Link>
            </h3>

            <p className="text-xs sm:text-[13px] text-slate-400 line-clamp-2 leading-relaxed">
              {app.summary}
            </p>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
            <Link
              href={`/apps/${app.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all hover:brightness-105 active:scale-95"
              style={{ backgroundColor: visual.btnBg, color: "#0f172a" }}
            >
              <Play className="w-3.5 h-3.5 fill-current" style={{ color: "#0f172a" }} />
              <span style={{ color: "#0f172a" }}>Mở app</span>
              <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "#0f172a" }} />
            </Link>

            <AppDownloadAction
              app={app}
              isLoggedIn={isLoggedIn}
              unlockedOrderId={unlockedOrderId}
            />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "list") {
    return (
      <article className="group bg-[#101420] rounded-2xl border border-white/10 hover:border-white/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/10"
            style={{ backgroundColor: `${visual.accentHex}20`, color: visual.accentHex }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-[11px]">
              <span
                className="font-extrabold uppercase tracking-wider"
                style={{ color: visual.accentHex }}
              >
                {app.suiteLabel}
              </span>
              <span className="text-slate-500">·</span>
              <span className="font-mono text-slate-400">{app.fileSizeFormatted}</span>
            </div>
            <h4 className="text-sm sm:text-base font-extrabold text-white leading-snug truncate">
              <Link href={`/apps/${app.slug}`} className="hover:opacity-90">
                {app.title}
              </Link>
            </h4>
            <p className="text-xs text-slate-400 line-clamp-1">{app.summary}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/apps/${app.slug}`}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-xl text-xs font-black transition-all hover:brightness-105"
            style={{ backgroundColor: visual.btnBg, color: "#0f172a" }}
          >
            <Play className="w-3.5 h-3.5 fill-current" style={{ color: "#0f172a" }} />
            <span style={{ color: "#0f172a" }}>Mở app</span>
          </Link>
          <AppDownloadAction
            app={app}
            isLoggedIn={isLoggedIn}
            unlockedOrderId={unlockedOrderId}
            compact
          />
        </div>
      </article>
    );
  }

  // Default: compact quick-scan catalog grid card
  return (
    <article className="group bg-[#101420] rounded-2xl sm:rounded-3xl border border-white/10 hover:border-white/25 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 shadow-sm">
      <div className="space-y-3">
        {/* Top Meta */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span
            className="font-extrabold uppercase tracking-wider truncate"
            style={{ color: visual.accentHex }}
          >
            {app.suiteLabel}
          </span>
          {app.badge ? (
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0"
              style={{
                color: visual.accentHex,
                borderColor: `${visual.accentHex}45`,
                backgroundColor: `${visual.accentHex}15`,
              }}
            >
              {app.badge}
            </span>
          ) : (
            <span className="font-mono text-slate-400 shrink-0">
              {app.fileSizeFormatted}
            </span>
          )}
        </div>

        {/* Title & Summary */}
        <div className="space-y-1">
          <h4 className="text-base font-black text-white leading-snug line-clamp-2">
            <Link href={`/apps/${app.slug}`} className="hover:opacity-90 transition-opacity">
              {app.title}
            </Link>
          </h4>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {app.summary}
          </p>
        </div>

        {/* Content-Driven Mini UI Illustration */}
        <SuiteMiniIllustration app={app} accentHex={visual.accentHex} />
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-white/10 flex items-center gap-2">
        <Link
          href={`/apps/${app.slug}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl text-xs font-black transition-all hover:brightness-105 active:scale-95"
          style={{ backgroundColor: visual.btnBg, color: "#0f172a" }}
        >
          <Play className="w-3.5 h-3.5 fill-current" style={{ color: "#0f172a" }} />
          <span style={{ color: "#0f172a" }}>Mở app</span>
        </Link>

        <AppDownloadAction
          app={app}
          isLoggedIn={isLoggedIn}
          unlockedOrderId={unlockedOrderId}
        />
      </div>
    </article>
  );
}
