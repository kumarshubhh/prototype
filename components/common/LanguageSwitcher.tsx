'use client';

import React from 'react';
import { LOCALES } from '@/i18n/config';
import { useI18n } from '@/i18n/hooks';

export function LanguageSwitcher({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  const { lang, setLang } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-full border p-0.5 shrink-0 ${
        dark
          ? 'border-white/20 bg-white/10'
          : 'border-slate-300 bg-slate-100'
      }`}
    >
      {LOCALES.map((loc) => {
        const active = lang === loc.code;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => setLang(loc.code)}
            aria-pressed={active}
            className={`rounded-full font-bold transition-all ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
            } ${
              active
                ? 'bg-[#1746A2] text-white shadow-xs'
                : dark
                ? 'text-slate-200 hover:text-white'
                : 'text-slate-600 hover:text-[#101828]'
            }`}
          >
            {loc.label}
          </button>
        );
      })}
    </div>
  );
}
