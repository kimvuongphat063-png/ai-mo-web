"use client";

import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { useLocale } from "./locale-provider";

export function LanguageToggle() {
  const { locale, toggleLocale } = useLocale();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-12 h-8 rounded-full bg-white/5 border border-white/10" />
    );
  }

  const isEn = locale === "en";

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={isEn ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"}
      title={isEn ? "Language: English (Click for Vietnamese)" : "Ngôn ngữ: Tiếng Việt (Bấm để đổi sang Tiếng Anh)"}
      className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer bg-white/8 hover:bg-white/15 text-slate-200 border-white/15 hover:border-[#00e5ff]/40 shrink-0"
    >
      <Languages className="w-3.5 h-3.5 text-[#00e5ff]" />
      <span className="text-[11px] font-mono font-extrabold tracking-wide">
        {isEn ? "EN" : "VI"}
      </span>
    </button>
  );
}
