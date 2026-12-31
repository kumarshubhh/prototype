'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { IconMapPin, IconSearch } from '@/components/common/Icons';

export function DistrictExplorerClient() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();
  const [stateTab, setStateTab] = useState<'ALL' | 'UP' | 'UK'>('ALL');
  const [query, setQuery] = useState('');

  const upCount = db.districts.filter((d) => d.state === 'UP').length;
  const ukCount = db.districts.filter((d) => d.state === 'UK').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.districts
      .filter((d) => (stateTab === 'ALL' ? true : d.state === stateTab))
      .filter((d) =>
        !q
          ? true
          : d.name.toLowerCase().includes(q) ||
            d.hindiName.includes(q) ||
            d.division.toLowerCase().includes(q)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [db.districts, stateTab, query]);

  const articleCounts = useMemo(() => {
    const map: Record<string, number> = {};
    db.articles
      .filter((a) => a.status === 'published' && a.districtSlug)
      .forEach((a) => {
        const k = a.districtSlug!;
        map[k] = (map[k] ?? 0) + 1;
      });
    return map;
  }, [db.articles]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#101828] via-[#1746A2] to-[#0D9488] p-6 sm:p-8 text-white">
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
          {t.brand.coverage}
        </p>
        <h1 className="mt-1 text-2xl sm:text-4xl font-black">
          {lang === 'hi'
            ? `सभी ${upCount + ukCount} ज़िले — उत्तर प्रदेश (${upCount}) व उत्तराखंड (${ukCount})`
            : `All ${upCount + ukCount} Districts — UP (${upCount}) & Uttarakhand (${ukCount})`}
        </h1>
        <p className="mt-2 text-sm text-blue-100 max-w-2xl">
          {t.home.districtSubtitle}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2">
          {[
            { id: 'ALL', label: `All (${upCount + ukCount})` },
            { id: 'UP', label: `Uttar Pradesh (${upCount})` },
            { id: 'UK', label: `Uttarakhand (${ukCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStateTab(tab.id as 'ALL' | 'UP' | 'UK')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                stateTab === tab.id
                  ? 'bg-[#1746A2] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-80">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search district or division..."
            className="w-full rounded-lg border border-slate-300 bg-[#F5F7FB] pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#1746A2] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filtered.map((dist) => {
          const count = articleCounts[dist.slug] ?? 0;
          return (
            <Link
              key={dist.id}
              href={`/district/${dist.slug}`}
              className={`group rounded-xl border p-3.5 transition-all hover:shadow-md ${
                dist.active
                  ? 'border-slate-200 bg-white hover:border-[#1746A2]'
                  : 'border-dashed border-slate-300 bg-slate-50 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                    dist.state === 'UP' ? 'bg-blue-50 text-[#1746A2]' : 'bg-teal-50 text-teal-700'
                  }`}
                >
                  {dist.state}
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  {count} {count === 1 ? 'story' : 'stories'}
                </span>
              </div>
              <h2 className="mt-2 flex items-center gap-1 text-sm font-extrabold text-[#101828] group-hover:text-[#1746A2] truncate">
                <IconMapPin size={12} className="shrink-0 text-[#E31B32]" />
                <span className="truncate">{dist.name}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{dist.hindiName}</p>
              <p className="text-[10px] text-slate-400 mt-1">{dist.division} Division</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
