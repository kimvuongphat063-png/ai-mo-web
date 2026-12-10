"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  type Locale,
} from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "vi",
  isEn: false,
  setLocale: () => {},
  toggleLocale: () => {},
});

function readCookieLocale(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  return match ? normalizeLocale(decodeURIComponent(match[1])) : null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");
  const router = useRouter();

  useEffect(() => {
    const fromCookie = readCookieLocale();
    const fromStorage =
      typeof window !== "undefined" ? localStorage.getItem(LOCALE_STORAGE_KEY) : null;
    const initial = normalizeLocale(fromCookie ?? fromStorage);
    setLocaleState(initial);
    document.documentElement.lang = initial;
  }, []);

  const setLocale = (next: Locale) => {
    const normalized = normalizeLocale(next);
    setLocaleState(normalized);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, normalized);
      document.cookie = `${LOCALE_COOKIE}=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = normalized;
    } catch {}
    router.refresh();
  };

  const toggleLocale = () => {
    setLocale(locale === "vi" ? "en" : "vi");
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        isEn: locale === "en",
        setLocale,
        toggleLocale,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
