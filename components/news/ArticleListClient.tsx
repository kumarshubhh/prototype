'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { AdBanner, EmptyState } from '@/components/common/CommonUI';
import { ArticleCard } from '@/components/news/ArticleCard';
import { IconMapPin, IconSearch } from '@/components/common/Icons';
import type { StateCode } from '@/types';

export function ArticleListClient({
  title,
  subtitle,
  categorySlug,
  stateFilter,
  districtSlug,
  initialQuery = '',
  accent = '#1746A2',
}: {
  title: string;
  subtitle?: string;
  categorySlug?: string;
  stateFilter?: StateCode;
  districtSlug?: string;
  initialQuery?: string;
  accent?: string;
}) {
  const { db } = useAppStore();
  const { lang, t } = useI18n();
  const [query, setQuery] = useState(initialQuery);
  const [selectedCat, setSelectedCat] = useState(categorySlug ?? 'all');
  const [selectedDist, setSelectedDist] = useState(districtSlug ?? 'all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [visibleCount, setVisibleCount] = useState(9);

  const districtOptions = useMemo(() => {
    if (stateFilter === 'UP' || stateFilter === 'UK') {
      return db.districts.filter((d) => d.state === stateFilter && d.active);
    }
    return db.districts.filter((d) => d.active);
  }, [db.districts, stateFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.articles
      .filter((a) => a.status === 'published')
      .filter((a) => (stateFilter ? a.state === stateFilter : true))
      .filter((a) => (selectedCat !== 'all' ? a.categorySlug === selectedCat : true))
      .filter((a) => (selectedDist !== 'all' ? a.districtSlug === selectedDist : true))
      .filter((a) => {
        if (!q) return true;
        return (
          a.headline.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q)) ||
          (a.districtSlug ?? '').toLowerCase().includes(q) ||
          a.reporterName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === 'popular'
          ? b.views - a.views
          : new Date(b.publishedAt ?? b.createdAt).getTime() -
            new Date(a.publishedAt ?? a.createdAt).getTime()
      );
  }, [db.articles, stateFilter, selectedCat, selectedDist, query, sortBy]);

  const shown = filtered.slice(0, visibleCount);
  const featured = shown[0];
  const rest = shown.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div
        className="rounded-2xl p-6 text-white shadow-sm"
        style={{ background: `linear-gradient(120deg, #101828 0%, ${accent} 100%)` }}
      >
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
          G NEWS 24 UK AND UP
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-blue-100/90 max-w-2xl">{subtitle}</p>}
        <p className="mt-3 text-xs font-semibold text-white/80">
          {filtered.length} {t.common.publishedCount}
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col md:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative flex-1">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(9);
            }}
            placeholder={t.nav.searchPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-[#F5F7FB] pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#1746A2] focus:bg-white focus:outline-none"
          />
        </div>
        {!categorySlug && (
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">{t.common.allCategories}</option>
            {db.categories.filter((c) => c.active).map((c) => (
              <option key={c.id} value={c.slug}>{lang === 'hi' ? c.hindiName || c.name : c.name}</option>
            ))}
          </select>
        )}
        {!districtSlug && (stateFilter === 'UP' || stateFilter === 'UK' || !stateFilter) && (
          <select
            value={selectedDist}
            onChange={(e) => setSelectedDist(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">{t.common.allDistricts}</option>
            {districtOptions.map((d) => (
              <option key={d.id} value={d.slug}>{lang === 'hi' ? d.hindiName : d.name} ({d.state})</option>
            ))}
          </select>
        )}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-[#1746A2]"
        >
          <option value="latest">{t.common.sortLatest}</option>
          <option value="popular">{t.common.sortPopular}</option>
        </select>
      </div>

      {/* Quick district pills on state pages */}
      {(stateFilter === 'UP' || stateFilter === 'UK') && !districtSlug && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 shrink-0">
            <IconMapPin size={12} className="text-[#E31B32]" /> Districts:
          </span>
          {districtOptions.slice(0, 14).map((d) => (
            <Link
              key={d.id}
              href={`/district/${d.slug}`}
              className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#1746A2] hover:text-[#1746A2]"
            >
              {d.name}
            </Link>
          ))}
          <Link href="/districts" className="shrink-0 text-[11px] font-bold text-[#1746A2] hover:underline px-2">
            View all {stateFilter === 'UP' ? 75 : 13} →
          </Link>
        </div>
      )}

      <AdBanner placement="category_banner" />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching articles found"
          description="Try clearing your search or selecting a different district or category filter."
          action={
            <button
              onClick={() => {
                setQuery('');
                setSelectedCat(categorySlug ?? 'all');
                setSelectedDist(districtSlug ?? 'all');
              }}
              className="rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white hover:bg-[#10347A]"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {featured && <ArticleCard article={featured} variant="hero" />}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          )}
          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setVisibleCount((c) => c + 9)}
                className="rounded-xl border-2 border-[#1746A2] bg-white px-6 py-2.5 text-sm font-extrabold text-[#1746A2] hover:bg-[#1746A2] hover:text-white transition-colors"
              >
                Load More Articles ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
