'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { formatDateTime } from '@/lib/utils/format';
import { IconClock } from '@/components/common/Icons';

export default function LiveSchedulePage() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();

  const list = db.broadcasts
    .filter((b) => b.status === 'scheduled' || b.status === 'live')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1746A2] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#1746A2]">{t.nav.liveTv}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">{t.live.todaySchedule}</h1>
        </div>
        <Link href="/live" className="rounded-lg bg-[#E31B32] px-4 py-2 text-xs font-bold text-white">
          ← {t.nav.liveTv}
        </Link>
      </div>

      <div className="space-y-4">
        {list.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{t.live.noResults}</p>
        ) : (
          list.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <img src={b.thumbnail} alt="" className="w-full sm:w-44 h-28 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${b.status === 'live' ? 'bg-[#E31B32] text-white' : 'bg-blue-50 text-[#1746A2]'}`}>
                    {t.dashboard.status[b.status]}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 uppercase">{b.categorySlug}</span>
                  <span className="text-[11px] text-slate-400">• {b.durationMinutes} min</span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-[#101828]">
                  {lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}
                </h2>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {lang === 'hi' ? b.descriptionHi || b.descriptionEn : b.descriptionEn}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1746A2]">
                  <IconClock size={13} /> {formatDateTime(b.scheduledAt)} • Anchor: {b.anchorName}
                </p>
              </div>
              {b.status === 'live' && (
                <Link href="/live" className="rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-bold text-white shrink-0">
                  {t.home.watchLive}
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
