'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export function HomepageManagerClient() {
  const { db, updateHomepageConfig } = useAppStore();
  const [newHeadline, setNewHeadline] = useState('');

  const published = db.articles.filter((a) => a.status === 'published');

  const toggleFeatured = (id: string) => {
    const exists = db.homepage.featuredArticleIds.includes(id);
    const next = exists
      ? db.homepage.featuredArticleIds.filter((x) => x !== id)
      : [...db.homepage.featuredArticleIds, id].slice(0, 4);
    updateHomepageConfig({ featuredArticleIds: next });
  };

  const toggleTrending = (id: string) => {
    const exists = db.homepage.trendingArticleIds.includes(id);
    const next = exists
      ? db.homepage.trendingArticleIds.filter((x) => x !== id)
      : [...db.homepage.trendingArticleIds, id].slice(0, 6);
    updateHomepageConfig({ trendingArticleIds: next });
  };

  const addBreakingLine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeadline.trim()) return;
    updateHomepageConfig({
      breakingHeadlines: [newHeadline.trim(), ...db.homepage.breakingHeadlines],
    });
    setNewHeadline('');
  };

  const removeBreakingLine = (idx: number) => {
    updateHomepageConfig({
      breakingHeadlines: db.homepage.breakingHeadlines.filter((_, i) => i !== idx),
    });
  };

  const toggleSection = (id: string) => {
    updateHomepageConfig({
      sections: db.homepage.sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blue-50 border border-blue-200 p-4">
        <p className="text-xs font-semibold text-[#101828]">
          Changes made here update the <strong>public homepage</strong> immediately.
        </p>
        <Link href="/" className="rounded-lg bg-[#1746A2] px-4 py-1.5 text-xs font-bold text-white">
          Preview Public Homepage →
        </Link>
      </div>

      {/* Hero Lead Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-black text-[#101828]">Hero Lead Story</h2>
        <select
          value={db.homepage.heroArticleId}
          onChange={(e) => updateHomepageConfig({ heroArticleId: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs sm:text-sm bg-white font-semibold"
        >
          {published.map((a) => (
            <option key={a.id} value={a.id}>{a.headline}</option>
          ))}
        </select>
      </div>

      {/* Breaking News Ticker Headlines */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-[#101828]">Breaking News Ticker</h2>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={db.homepage.tickerEnabled}
              onChange={(e) => updateHomepageConfig({ tickerEnabled: e.target.checked })}
            />
            Ticker Enabled
          </label>
        </div>
        <form onSubmit={addBreakingLine} className="flex gap-2">
          <input
            value={newHeadline}
            onChange={(e) => setNewHeadline(e.target.value)}
            placeholder="Add new breaking headline to red ticker..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-[#E31B32] px-4 py-2 text-xs font-bold text-white">
            <IconPlus size={14} /> Add
          </button>
        </form>
        <div className="space-y-2">
          {db.homepage.breakingHeadlines.map((line, i) => (
            <div key={`${i}-${line}`} className="flex items-center justify-between gap-3 rounded-lg bg-red-50/70 border border-red-100 px-3 py-2">
              <span className="text-xs font-semibold text-[#101828]">{line}</span>
              <button onClick={() => removeBreakingLine(i)} className="text-[#E31B32] hover:bg-red-100 rounded p-1">
                <IconTrash size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Section Toggles */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-black text-[#101828]">Homepage Sections Visibility</h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {db.homepage.sections.map((s) => (
            <label key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50">
              <span className="text-xs font-bold text-[#101828]">{s.label}</span>
              <input type="checkbox" checked={s.enabled} onChange={() => toggleSection(s.id)} />
            </label>
          ))}
        </div>
      </div>

      {/* Featured & Trending picker */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-sm font-black text-[#101828]">Featured & Trending Slots</h2>
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {published.slice(0, 16).map((a) => {
            const isFeat = db.homepage.featuredArticleIds.includes(a.id);
            const isTrend = db.homepage.trendingArticleIds.includes(a.id);
            return (
              <div key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="font-semibold text-[#101828] truncate flex-1">{a.headline}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleFeatured(a.id)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isFeat ? 'bg-[#1746A2] text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {isFeat ? 'Featured ✓' : '+ Featured'}
                  </button>
                  <button
                    onClick={() => toggleTrending(a.id)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isTrend ? 'bg-[#E31B32] text-white' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {isTrend ? 'Trending ✓' : '+ Trending'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
