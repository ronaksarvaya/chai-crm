"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe2 } from "lucide-react";
import { localeOptions, useTranslation, type Locale } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#7B1E32] px-2.5 py-1.5 text-xs font-semibold hover:bg-[#3B0C16]"
        aria-haspopup="menu"
        aria-expanded={open}
        title={t("Languages")}
      >
        <Globe2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t("Languages")}</span>
      </button>
      <div
        className={`absolute right-0 top-full z-50 mt-2 min-w-40 origin-top-right rounded-xl border border-white/10 bg-[#211A1C]/95 p-1.5 shadow-2xl backdrop-blur-md transition-all duration-150 ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
        role="menu"
        aria-label={t("Languages")}
      >
        {localeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            aria-checked={locale === option.value}
            onClick={() => {
              setLocale(option.value as Locale);
              setOpen(false);
            }}
            className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-xs font-semibold text-white hover:bg-white/10"
          >
            <span>{option.label}</span>
            {locale === option.value && <Check className="h-3.5 w-3.5 text-[#F5C451]" />}
          </button>
        ))}
      </div>
    </div>
  );
}
