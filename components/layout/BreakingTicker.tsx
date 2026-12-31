'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { IconFlame, IconPause, IconPlay } from '@/components/common/Icons';

export function BreakingTicker() {
  const { db } = useAppStore();
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);

  if (!db.homepage.tickerEnabled || db.homepage.breakingHeadlines.length === 0) return null;

  const items = db.homepage.breakingHeadlines;

  return (
    <div className="bg-[#E31B32] text-white border-b border-red-700/60 no-print">
      <div className="mx-auto flex max-w-7xl items-center">
        <div className="flex shrink-0 items-center gap-1.5 bg-[#101828] px-3 sm:px-4 py-2 text-[11px] font-black uppercase tracking-widest">
          <IconFlame size={13} className="text-[#E31B32]" />
          <span>{t.ticker.breaking}</span>
        </div>
        <div className="relative flex-1 overflow-hidden py-2">
          <div className={`ticker-track ${paused ? 'paused' : ''}`}>
            {[...items, ...items].map((headline, idx) => (
              <Link
                key={`${idx}-${headline}`}
                href={`/search?q=${encodeURIComponent(headline.slice(0, 28))}`}
                className="inline-flex items-center whitespace-nowrap px-6 text-xs sm:text-[13px] font-semibold hover:underline"
              >
                <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-white/80" />
                {headline}
              </Link>
            ))}
          </div>
        </div>
        <button
          onClick={() => setPaused((p) => !p)}
          className="shrink-0 flex items-center gap-1 bg-red-800/70 hover:bg-red-900 px-3 py-2 text-[11px] font-bold transition-colors"
          aria-label={paused ? t.ticker.resume : t.ticker.pause}
        >
          {paused ? <IconPlay size={13} /> : <IconPause size={13} />}
          <span className="hidden sm:inline">{paused ? t.ticker.resume : t.ticker.pause}</span>
        </button>
      </div>
    </div>
  );
}
