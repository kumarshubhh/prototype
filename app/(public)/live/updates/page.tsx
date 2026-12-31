'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { formatDateTime } from '@/lib/utils/format';

export default function LiveUpdatesPage() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E31B32] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#E31B32]">{t.nav.liveTv}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">{t.live.updates}</h1>
        </div>
        <Link href="/live" className="rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white">← {t.nav.liveTv}</Link>
      </div>

      <div className="space-y-4">
        {db.liveUpdates.map((u) => (
          <div key={u.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs border-l-4 border-l-[#E31B32]">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="font-bold uppercase text-[#1746A2]">{u.categorySlug}</span>
              <span>•</span>
              <span>{formatDateTime(u.createdAt)}</span>
            </div>
            <h2 className="mt-1.5 text-base sm:text-lg font-black text-[#101828]">
              {lang === 'hi' ? u.titleHi || u.titleEn : u.titleEn}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {lang === 'hi' ? u.contentHi || u.contentEn : u.contentEn}
            </p>
            {u.relatedArticleSlug && (
              <Link href={`/news/${u.relatedArticleSlug}`} className="mt-2.5 inline-block text-xs font-bold text-[#1746A2] hover:underline">
                {t.article.readMore} →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
