'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { LivePlayer } from '@/components/live/LivePlayer';
import { formatDateTime } from '@/lib/utils/format';
import { IconSearch, IconX } from '@/components/common/Icons';

export default function LiveArchivePage() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const ended = useMemo(
    () =>
      db.broadcasts
        .filter((b) => b.status === 'ended')
        .filter((b) => (category === 'all' ? true : b.categorySlug === category))
        .filter((b) => {
          const q = query.trim().toLowerCase();
          if (!q) return true;
          return b.titleEn.toLowerCase().includes(q) || b.titleHi.includes(q);
        }),
    [db.broadcasts, category, query]
  );

  const activeRec = playingId ? ended.find((b) => b.id === playingId) : null;
  const cats = Array.from(new Set(db.broadcasts.map((b) => b.categorySlug)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1746A2] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#1746A2]">{t.nav.liveTv}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">{t.live.archive}</h1>
        </div>
        <Link href="/live" className="rounded-lg bg-[#E31B32] px-4 py-2 text-xs font-bold text-white">← {t.nav.liveTv}</Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.live.searchArchive}
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="all">{t.live.allCategories}</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ended.length === 0 ? (
          <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{t.live.noResults}</p>
        ) : (
          ended.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col">
              <img src={b.thumbnail} alt="" className="aspect-video w-full object-cover" />
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase mb-1.5">
                  <span className="text-[#1746A2]">{b.categorySlug}</span>
                  <span className={b.recordingUrl ? 'text-emerald-700' : 'text-slate-400'}>
                    {b.recordingUrl ? t.live.recordingAvailable : t.live.recordingUnavailable}
                  </span>
                </div>
                <h2 className="text-sm font-black text-[#101828] line-clamp-2">
                  {lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}
                </h2>
                <p className="text-[11px] text-slate-500 mt-1 flex-1">{formatDateTime(b.endedAt ?? b.scheduledAt)}</p>
                <div className="mt-3 pt-2 border-t border-slate-100">
                  {b.recordingUrl ? (
                    <button
                      onClick={() => setPlayingId(b.id)}
                      className="w-full rounded-lg bg-[#1746A2] py-2 text-xs font-bold text-white hover:bg-[#10347A]"
                    >
                      {t.live.watchRecording}
                    </button>
                  ) : (
                    <div className="rounded-lg bg-slate-100 py-2 text-center text-xs font-semibold text-slate-500">
                      {t.live.recordingUnavailable}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {activeRec && activeRec.recordingUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-4xl rounded-2xl bg-[#101828] p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between text-white">
              <h3 className="text-sm font-black truncate">{lang === 'hi' ? activeRec.titleHi || activeRec.titleEn : activeRec.titleEn}</h3>
              <button onClick={() => setPlayingId(null)} className="rounded p-1 hover:bg-white/10"><IconX size={18} /></button>
            </div>
            <LivePlayer
              provider={activeRec.provider}
              streamUrl={activeRec.recordingUrl}
              title={activeRec.titleEn}
              thumbnail={activeRec.thumbnail}
              isDemoStream={activeRec.isDemoStream}
            />
          </div>
        </div>
      )}
    </div>
  );
}
