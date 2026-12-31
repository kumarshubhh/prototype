'use client';

import React from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { pickBilingualText, useI18n } from '@/i18n/hooks';
import { formatCompactNumber, formatRelativeTime } from '@/lib/utils/format';
import type { Article } from '@/types';
import { IconBookmark, IconClock, IconEye, IconFlame, IconMapPin } from '@/components/common/Icons';

export function ArticleCard({
  article,
  variant = 'grid',
}: {
  article: Article;
  variant?: 'hero' | 'featured' | 'horizontal' | 'compact' | 'grid';
}) {
  const { db, isBookmarked, toggleBookmark } = useAppStore();
  const { lang, t } = useI18n();
  const cat = db.categories.find((c) => c.slug === article.categorySlug);
  const dist = article.districtSlug
    ? db.districts.find((d) => d.slug === article.districtSlug)
    : undefined;
  const saved = isBookmarked(article.id);
  const headline = pickBilingualText(lang, article.headline, article.headlineHi).text;
  const summary = pickBilingualText(lang, article.summary, article.summaryHi).text;
  const catName = lang === 'hi' ? cat?.hindiName || cat?.name || article.categorySlug : cat?.name || article.categorySlug;
  const distName = dist ? (lang === 'hi' ? dist.hindiName || dist.name : dist.name) : undefined;

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(article.id);
  };

  if (variant === 'hero') {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-[#101828] min-h-[340px] sm:min-h-[430px] shadow-md"
      >
        <img
          src={article.featuredImage}
          alt={article.altText || article.headline}
          className="absolute inset-0 h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101828] via-[#101828]/60 to-transparent" />
        <div className="relative z-10 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {article.isBreaking && (
              <span className="inline-flex items-center gap-1 rounded bg-[#E31B32] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white">
                <IconFlame size={11} /> Breaking
              </span>
            )}
            <span
              className="rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: cat?.color ?? '#1746A2' }}
            >
              {cat?.name ?? article.categorySlug}
            </span>
            {dist && (
              <span className="inline-flex items-center gap-1 rounded bg-white/15 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-white">
                <IconMapPin size={10} /> {dist.name}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-white leading-tight group-hover:text-blue-200 transition-colors">
            {headline}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-200 line-clamp-2 max-w-2xl">
            {summary}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-white">{article.reporterName}</span>
              <span className="inline-flex items-center gap-1"><IconClock size={12} /> {formatRelativeTime(article.publishedAt ?? article.createdAt)}</span>
              <span className="inline-flex items-center gap-1"><IconEye size={12} /> {formatCompactNumber(article.views)}</span>
            </div>
            <button
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                saved ? 'bg-[#E31B32] text-white' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
              aria-label="Toggle bookmark"
            >
              <IconBookmark size={12} filled={saved} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3 hover:border-[#1746A2]/40 hover:shadow-md transition-all"
      >
        <div className="relative h-24 w-32 sm:h-28 sm:w-40 shrink-0 overflow-hidden rounded-lg bg-slate-100">
          <img
            src={article.featuredImage}
            alt={article.altText || article.headline}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {article.isBreaking && (
            <span className="absolute top-1.5 left-1.5 rounded bg-[#E31B32] px-1.5 py-0.5 text-[9px] font-black uppercase text-white">
              Live
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              <span style={{ color: cat?.color ?? '#1746A2' }}>{catName}</span>
              {distName && <span className="text-slate-400">• {distName}</span>}
              {article.isLiveCoverage && <span className="rounded bg-[#E31B32] px-1.5 text-[9px] text-white">{t.article.liveCoverage}</span>}
            </div>
            <h3 className="mt-1 text-sm font-extrabold text-[#101828] leading-snug line-clamp-2 group-hover:text-[#1746A2] transition-colors">
              {headline}
            </h3>
            <p className="mt-1 hidden sm:block text-xs text-slate-500 line-clamp-1">{summary}</p>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1"><IconClock size={11} /> {formatRelativeTime(article.publishedAt ?? article.createdAt)}</span>
            <button
              onClick={handleBookmark}
              className={`hover:text-[#E31B32] ${saved ? 'text-[#E31B32]' : ''}`}
              aria-label="Bookmark article"
            >
              <IconBookmark size={14} filled={saved} />
            </button>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="group flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-0"
      >
        <img
          src={article.featuredImage}
          alt={article.altText || article.headline}
          className="h-14 w-20 rounded-md object-cover shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-bold text-[#101828] leading-snug line-clamp-2 group-hover:text-[#1746A2] transition-colors">
            {headline}
          </h4>
          <p className="mt-1 text-[10px] text-slate-400 flex items-center gap-2">
            <span>{distName ?? catName}</span>
            <span>•</span>
            <span>{formatRelativeTime(article.publishedAt ?? article.createdAt)}</span>
          </p>
        </div>
      </Link>
    );
  }

  // Default grid / featured card
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:border-[#1746A2]/40 hover:shadow-md transition-all h-full"
    >
      <div className={`relative overflow-hidden bg-slate-100 ${variant === 'featured' ? 'aspect-[16/10]' : 'aspect-[16/9]'}`}>
        <img
          src={article.featuredImage}
          alt={article.altText || article.headline}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {article.isBreaking && (
            <span className="rounded bg-[#E31B32] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
              Breaking
            </span>
          )}
          <span
            className="rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm"
            style={{ backgroundColor: cat?.color ?? '#1746A2' }}
          >
            {cat?.name ?? article.categorySlug}
          </span>
        </div>
        <button
          onClick={handleBookmark}
          className={`absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
            saved ? 'bg-[#E31B32] text-white' : 'bg-black/45 text-white hover:bg-[#1746A2]'
          }`}
          aria-label="Bookmark article"
        >
          <IconBookmark size={13} filled={saved} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        {distName && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1746A2] mb-1">
            <IconMapPin size={10} /> {distName}
          </span>
        )}
        <h3 className={`font-extrabold text-[#101828] leading-snug group-hover:text-[#1746A2] transition-colors line-clamp-2 ${variant === 'featured' ? 'text-base' : 'text-sm'}`}>
          {headline}
        </h3>
        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 flex-1">{summary}</p>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
          <span className="truncate font-medium text-slate-600">{article.reporterName}</span>
          <span className="shrink-0 inline-flex items-center gap-1">
            <IconEye size={11} /> {formatCompactNumber(article.views)}
          </span>
        </div>
      </div>
    </Link>
  );
}
