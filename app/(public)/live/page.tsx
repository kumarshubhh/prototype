'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { LivePlayer } from '@/components/live/LivePlayer';
import { ArticleCard } from '@/components/news/ArticleCard';
import { formatCompactNumber, formatDateTime } from '@/lib/utils/format';
import { IconClock, IconEye, IconShare } from '@/components/common/Icons';

export default function LivePage() {
  const { db, toast } = useAppStore();
  const { lang, t } = useI18n();

  const active = db.broadcasts.find((b) => b.status === 'live');
  const upcoming = db.broadcasts
    .filter((b) => b.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  const recent = db.broadcasts.filter((b) => b.status === 'ended').slice(0, 4);
  const updates = db.liveUpdates.slice(0, 6);
  const relatedNews = db.articles.filter((a) => a.status === 'published').slice(0, 4);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: active?.titleEn ?? t.live.pageTitle, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        toast('Live page link copied', 'success');
      }
    } catch {
      // Cancelled
    }
  };

  const title = active ? (lang === 'hi' ? active.titleHi || active.titleEn : active.titleEn) : t.live.noActiveBroadcast;
  const desc = active ? (lang === 'hi' ? active.descriptionHi || active.descriptionEn : active.descriptionEn) : t.live.noActiveDesc;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E31B32] pb-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-[#E31B32]">
            {t.brand.name} • {t.nav.liveTv}
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">{t.live.pageTitle}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <Link href="/live" className="rounded-full bg-[#E31B32] px-4 py-1.5 text-white">{t.nav.liveTv}</Link>
          <Link href="/live/schedule" className="rounded-full bg-white border border-slate-200 px-4 py-1.5 text-slate-700 hover:border-[#1746A2]">{t.live.schedule}</Link>
          <Link href="/live/archive" className="rounded-full bg-white border border-slate-200 px-4 py-1.5 text-slate-700 hover:border-[#1746A2]">{t.live.archive}</Link>
          <Link href="/live/updates" className="rounded-full bg-white border border-slate-200 px-4 py-1.5 text-slate-700 hover:border-[#1746A2]">{t.live.updates}</Link>
        </div>
      </div>

      {/* Main Broadcast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          {active ? (
            <LivePlayer
              provider={active.provider}
              streamUrl={active.streamUrl}
              title={title}
              thumbnail={active.thumbnail}
              isLive
              isDemoStream={active.isDemoStream}
            />
          ) : (
            <LivePlayer
              provider="youtube"
              streamUrl=""
              title={t.live.noActiveBroadcast}
              thumbnail="/images/art-studio.svg"
              offlineMode
            />
          )}

          {/* Broadcast Info Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {active ? (
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#E31B32] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    {t.live.liveIndicator}
                  </span>
                ) : (
                  <span className="rounded bg-slate-200 px-2.5 py-0.5 text-[10px] font-black uppercase text-slate-700">
                    {t.dashboard.status.offline}
                  </span>
                )}
                {active && (
                  <span className="rounded bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#1746A2]">
                    {active.categorySlug}
                  </span>
                )}
                {active && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <IconEye size={13} /> {formatCompactNumber(active.demoViewerCount)} {t.live.simulatedViewers}
                  </span>
                )}
              </div>
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <IconShare size={13} /> {t.article.share}
              </button>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#101828] leading-snug">{title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            {active && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span><strong>Anchor:</strong> {active.anchorName}</span>
                <span className="inline-flex items-center gap-1">
                  <IconClock size={12} /> {formatDateTime(active.startedAt ?? active.scheduledAt)}
                </span>
                <span className="uppercase font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded">{active.provider}</span>
              </div>
            )}
            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-semibold text-amber-900">
              {t.live.demoStreamNote}
            </p>
          </div>

          {/* Live Updates Feed */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#101828]">{t.live.updates}</h3>
              <Link href="/live/updates" className="text-xs font-bold text-[#1746A2] hover:underline">{t.home.viewAll} →</Link>
            </div>
            <div className="space-y-4">
              {updates.map((u) => (
                <div key={u.id} className="border-l-2 border-[#E31B32] pl-4">
                  <p className="text-[10px] font-bold text-slate-400">{formatDateTime(u.createdAt)}</p>
                  <p className="text-sm font-extrabold text-[#101828] mt-0.5">
                    {lang === 'hi' ? u.titleHi || u.titleEn : u.titleEn}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {lang === 'hi' ? u.contentHi || u.contentEn : u.contentEn}
                  </p>
                  {u.relatedArticleSlug && (
                    <Link href={`/news/${u.relatedArticleSlug}`} className="inline-block mt-1 text-[11px] font-bold text-[#1746A2] hover:underline">
                      {t.article.readMore} →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">{t.live.upcoming}</h3>
              <Link href="/live/schedule" className="text-[11px] font-bold text-[#1746A2] hover:underline">{t.home.viewAll}</Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">{t.live.noResults}</p>
            ) : (
              upcoming.map((b) => (
                <div key={b.id} className="flex gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <img src={b.thumbnail} alt="" className="h-14 w-24 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#101828] line-clamp-2">
                      {lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}
                    </p>
                    <p className="text-[10px] text-[#1746A2] font-semibold mt-1">{formatDateTime(b.scheduledAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">{t.live.recent}</h3>
              <Link href="/live/archive" className="text-[11px] font-bold text-[#1746A2] hover:underline">{t.home.viewAll}</Link>
            </div>
            {recent.map((b) => (
              <Link key={b.id} href="/live/archive" className="flex gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0 group">
                <img src={b.thumbnail} alt="" className="h-14 w-24 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#101828] group-hover:text-[#1746A2] line-clamp-2">
                    {lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {b.recordingUrl ? t.live.recordingAvailable : t.live.recordingUnavailable}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <Link
            href="/admin/live"
            className="block rounded-xl bg-[#101828] p-4 text-center text-xs font-bold text-white hover:bg-[#1746A2] transition-colors"
          >
            {t.live.openBroadcastAdmin} →
          </Link>
        </aside>
      </div>

      {/* Related News */}
      <section>
        <h2 className="text-lg font-black text-[#101828] mb-4">{t.live.relatedArticles}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedNews.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      </section>
    </div>
  );
}
