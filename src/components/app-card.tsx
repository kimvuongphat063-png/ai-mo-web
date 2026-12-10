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
import { useLocale } from "./locale-provider";
import { APP_SUITE_EN } from "@/lib/i18n";

export interface AppSuiteVisual {
  accentHex: string;
  btnBg: string;
  icon: typeof Calculator;
}

export const SUITE_VISUALS: Record<AppSuiteKey, AppSuiteVisual> = {
  commercial: {
    accentHex: "#10b981",
    btnBg: "#6ee7b7",
    icon: Calculator,
  },
  finance: {
    accentHex: "#0ea5e9",
    btnBg: "#7dd3fc",
    icon: Receipt,
  },
  production: {
    accentHex: "#f59e0b",
    btnBg: "#fcd34d",
    icon: Factory,
  },
  marketing: {
    accentHex: "#ec4899",
    btnBg: "#f9a8d4",
    icon: Megaphone,
  },
  governance: {
    accentHex: "#8b5cf6",
    btnBg: "#c4b5fd",
    icon: Briefcase,
  },
  education: {
    accentHex: "#3b82f6",
    btnBg: "#93c5fd",
    icon: GraduationCap,
  },
  cognitive: {
    accentHex: "#06b6d4",
    btnBg: "#67e8f9",
    icon: Keyboard,
  },
};

export const REAL_APP_PREVIEWS: Record<string, string> = {
  "lai-that-tung-don": "/images/apps-preview/lai-that-tung-don.png",
  "nhip-marketing-2027": "/images/apps-preview/nhip-marketing-2027.png",
  "bac-si-camp-fmp": "/images/apps-preview/bac-si-camp-fmp.png",
  "gia-ban-khuyen-mai": "/images/apps-preview/gia-ban-khuyen-mai.png",
  "ai-mo-quan-ly-shop": "/images/apps-preview/ai-mo-quan-ly-shop.png",
  "ai-mo-nghien-cuu": "/images/apps-preview/ai-mo-nghien-cuu.png",
  "bao-gia-chi-tiet": "/images/apps-preview/bao-gia-chi-tiet.png",
  "du-bao-dong-tien-13-tuan": "/images/apps-preview/du-bao-dong-tien-13-tuan.png",
  "ngan-sach-gia-dinh": "/images/apps-preview/ngan-sach-gia-dinh.png",
  "dinh-muc-nguyen-vat-lieu-bom": "/images/apps-preview/dinh-muc-nguyen-vat-lieu-bom.png",
  "toan-cap-2": "/images/apps-preview/toan-cap-2.png",
  "luyen-go-10-ngon": "/images/apps-preview/luyen-go-10-ngon.png",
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

function RealUiWindowFrame({
  app,
  previewSrc,
  accentHex,
  compact = false,
}: {
  app: HtmlAppWithManifest;
  previewSrc: string;
  accentHex: string;
  compact?: boolean;
}) {
  return (
    <div className="dark-surface-preserve rounded-2xl border border-white/10 bg-[#090d16] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 bg-[#0d121f]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-rose-400/90" />
          <span className="w-2 h-2 rounded-full bg-amber-400/90" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/90" />
          <span className="ml-1.5 text-[10px] font-mono text-slate-400 truncate">
            {app.slug}.heyaimo.local
          </span>
        </div>
        {app.badge && (
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0"
            style={{
              color: accentHex,
              borderColor: `${accentHex}55`,
              backgroundColor: `${accentHex}18`,
            }}
          >
            {app.badge}
          </span>
        )}
      </div>

      <div className={`relative aspect-[16/10] w-full bg-[#0b101b] overflow-hidden`}>
        <Image
          src={previewSrc}
          alt={`Giao diện thật của ${app.title}`}
          fill
          sizes={compact ? "(max-width: 768px) 100vw, 33vw" : "(max-width: 768px) 100vw, 50vw"}
          className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
        />
      </div>
    </div>
  );
}

function AppDownloadAction({
  app,
  isLoggedIn,
  unlockedOrderId,
  compact = false,
  isEn = false,
}: {
  app: HtmlAppWithManifest;
  isLoggedIn: boolean;
  unlockedOrderId?: string;
  compact?: boolean;
  isEn?: boolean;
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
          <span style={{ color: "#0f172a" }}>{isEn ? "Re-download" : "Tải lại"}</span>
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
      <span style={{ color: "#0f172a" }}>{isEn ? "Download" : "Tải file"}</span>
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
  const { isEn } = useLocale();
  const visual = SUITE_VISUALS[app.suite] || SUITE_VISUALS.commercial;
  const Icon = getAppSpecificIcon(app);
  const realPreviewSrc = app.previewImage || REAL_APP_PREVIEWS[app.slug];
  const suiteLabel = isEn ? APP_SUITE_EN[app.suite]?.label || app.suiteLabel : app.suiteLabel;

  if (variant === "spotlight") {
    return (
      <article className="group bg-[#101420] rounded-3xl border border-white/10 hover:border-white/25 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-lg">
        {/* Unified 16:10 Browser Window Preview */}
        <div className="p-3.5 pb-0">
          {realPreviewSrc ? (
            <RealUiWindowFrame app={app} previewSrc={realPreviewSrc} accentHex={visual.accentHex} />
          ) : (
            <div className="dark-surface-preserve rounded-2xl border border-white/10 bg-[#090d16] overflow-hidden">
              <div className="aspect-[16/10] w-full p-5 flex flex-col justify-between bg-[#0b101b]">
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
            </div>
          )}
        </div>

        {/* Spotlight Content */}
        <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className="font-extrabold uppercase tracking-wider truncate"
                style={{ color: visual.accentHex }}
              >
                {suiteLabel}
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
              <span style={{ color: "#0f172a" }}>{isEn ? "Open app" : "Mở app"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "#0f172a" }} />
            </Link>

            <AppDownloadAction
              app={app}
              isLoggedIn={isLoggedIn}
              unlockedOrderId={unlockedOrderId}
              isEn={isEn}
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
                {suiteLabel}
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
            isEn={isEn}
          />
        </div>
      </article>
    );
  }

  // Default: Catalog Grid card
  // Key flagship apps with real UI screenshots get a crisp 16:10 real UI preview window;
  // other catalog apps stay ultra-clean and scannable with Vietnamese feature bullets.
  return (
    <article className="group bg-[#101420] rounded-2xl sm:rounded-3xl border border-white/10 hover:border-white/25 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 shadow-sm">
      <div className="space-y-3">
        {realPreviewSrc ? (
          <RealUiWindowFrame
            app={app}
            previewSrc={realPreviewSrc}
            accentHex={visual.accentHex}
            compact
          />
        ) : null}

        {/* Top Meta */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            {!realPreviewSrc && (
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${visual.accentHex}20`, color: visual.accentHex }}
              >
                <Icon className="w-4 h-4" />
              </span>
            )}
            <span
              className="font-extrabold uppercase tracking-wider truncate"
              style={{ color: visual.accentHex }}
            >
              {suiteLabel}
            </span>
          </div>

          <span className="font-mono text-slate-400 shrink-0">
            {app.fileSizeFormatted}
          </span>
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

        {/* Crisp Vietnamese Feature Highlights (only when no real screenshot to keep card height balanced) */}
        {!realPreviewSrc && app.highlights.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-white/8">
            {app.highlights.slice(0, 2).map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-[11.5px] text-slate-300">
                <CheckCircle2
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: visual.accentHex }}
                />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-white/10 flex items-center gap-2">
        <Link
          href={`/apps/${app.slug}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl text-xs font-black transition-all hover:brightness-105 active:scale-95"
          style={{ backgroundColor: visual.btnBg, color: "#0f172a" }}
        >
          <Play className="w-3.5 h-3.5 fill-current" style={{ color: "#0f172a" }} />
          <span style={{ color: "#0f172a" }}>{isEn ? "Open app" : "Mở app"}</span>
        </Link>

        <AppDownloadAction
          app={app}
          isLoggedIn={isLoggedIn}
          unlockedOrderId={unlockedOrderId}
          isEn={isEn}
        />
      </div>
    </article>
  );
}
