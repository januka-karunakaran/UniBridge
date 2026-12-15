"use client";

import { useState } from "react";

import { resolveSupportedLocale, SUPPORTED_LOCALES } from "@/lib/locales";
import type { SupportedLocaleCode } from "@/styles/tokens";

export interface LocaleSwitcherProps {
  initialLocale?: SupportedLocaleCode;
  onChangeLocale?: (locale: SupportedLocaleCode) => void;
}

/**
 * Accessible language preference selector for English, Tamil, and Sinhala.
 */
export function LocaleSwitcher({
  initialLocale = "en",
  onChangeLocale,
}: LocaleSwitcherProps) {
  const [selected, setSelected] = useState<SupportedLocaleCode>(initialLocale);
  const activeLocale = resolveSupportedLocale(selected);

  function handleChange(nextCode: string) {
    const resolved = resolveSupportedLocale(nextCode);
    setSelected(resolved.code);
    if (typeof document !== "undefined") {
      document.documentElement.lang = resolved.code;
    }
    onChangeLocale?.(resolved.code);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="ub-locale-select" className="sr-only">
        Preferred language
      </label>
      <select
        id="ub-locale-select"
        aria-label="Preferred language"
        value={selected}
        onChange={(event) => handleChange(event.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
      >
        {SUPPORTED_LOCALES.map((locale) => (
          <option key={locale.code} value={locale.code}>
            {locale.nativeLabel}
          </option>
        ))}
      </select>
      <span className="sr-only" aria-live="polite">
        Active language: {activeLocale.englishName}
      </span>
    </div>
  );
}
