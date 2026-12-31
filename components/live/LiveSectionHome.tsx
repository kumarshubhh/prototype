'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { formatDateTime } from '@/lib/utils/format';
import { IconClock, IconPlay } from '@/components/common/Icons';

export function LiveSectionHome() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();

  const activeLive = db.broadcasts.find((b) => b.status === 'live');
  const nextScheduled = db.broadcasts
    .filter((b) => b.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];
  const recentEnded = db.broadcasts.filter((b) => b.status === 'ended').slice(0, 2);

  if (activeLive) {
    const title = lang === 'hi' ? activeLive.titleHi || activeLive.titleEn : activeLive.titleEn;
    const desc = lang === 'hi' ? activeLive.descriptionHi || activeLive.descriptionEn : activeLive.descriptionEn;
    return (
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-[#101828] text-white shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[280px] bg-black">
            <img
              src={activeLive.thumbnail}
              alt={title}
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded bg-[#E31B32] px-2.5 py-1 text-[11px] font-black uppercase tracking-widest text-white">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                {t.home.liveBadge}
              </span>
              {activeLive.isDemoStream && (
                <span className="rounded bg-black/70 px-2 py-1 text-[10px] font-bold text-amber-300">
                  DEMO
                </span>
              )}
            </div>
            <Link
              href="/live"
              className="absolute inset-0 flex items-center justify-center group"
              aria-label={t.home.watchLive}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E31B32] text-white shadow-2xl group-hover:scale-110 transition-transform">
                <IconPlay size={28} />
              </span>
            </Link>
          </div>
          <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-red-400">
                {t.brand.name} • {activeLive.categorySlug}
              </p>
              <h2 className="mt-2 text-xl sm:text-2xl font-black leading-snug">{title}</h2>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed line-clamp-3">{desc}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                <IconClock size={12} />
                <span>{formatDateTime(activeLive.startedAt ?? activeLive.scheduledAt)}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/live"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E31B32] px-5 py-2.5 text-xs font-black text-white hover:bg-red-700 transition-colors"
              >
                <IconPlay size={14} /> {t.home.watchLive}
              </Link>
              <Link
                href="/live/schedule"
                className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                {t.home.viewSchedule}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Honest Offline State (NO fake LIVE badge!)
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
            {t.dashboard.status.offline}
          </span>
          <h2 className="text-xl font-black text-[#101828]">{t.home.liveOfflineTitle}</h2>
          <p className="text-xs text-slate-600 max-w-xl">{t.home.liveOfflineDesc}</p>
          {nextScheduled && (
            <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs">
              <p className="font-bold text-[#1746A2] uppercase text-[10px] tracking-wider">{t.home.nextScheduled}</p>
              <p className="font-extrabold text-[#101828] mt-0.5">
                {lang === 'hi' ? nextScheduled.titleHi || nextScheduled.titleEn : nextScheduled.titleEn}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{formatDateTime(nextScheduled.scheduledAt)}</p>
            </div>
          )}
          <div className="pt-1 flex flex-wrap gap-2">
            <Link href="/live" className="rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white hover:bg-[#10347A]">
              {t.live.schedule}
            </Link>
            <Link href="/live/archive" className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              {t.live.archive}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500">{t.home.recentBroadcasts}</p>
          {recentEnded.map((b) => (
            <Link
              key={b.id}
              href="/live/archive"
              className="flex gap-3 rounded-xl border border-slate-200 p-2.5 hover:border-[#1746A2] transition-colors"
            >
              <img src={b.thumbnail} alt="" className="h-14 w-24 rounded-lg object-cover shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#101828] line-clamp-2">
                  {lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">{b.categorySlug}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
