'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlay } from '@/components/common/Icons';
import { formatCompactNumber, formatDateShort } from '@/lib/utils/format';

function VideosInner() {
  const { db } = useAppStore();
  const params = useSearchParams();
  const initialId = params.get('v');
  const [activeId, setActiveId] = useState<string>(initialId ?? db.videos[0]?.id ?? '');
  const [category, setCategory] = useState<string>('all');
  const [playingSim, setPlayingSim] = useState(false);

  const filtered = useMemo(
    () =>
      category === 'all'
        ? db.videos
        : db.videos.filter((v) => v.categorySlug === category),
    [db.videos, category]
  );

  const active =
    db.videos.find((v) => v.id === activeId) ?? filtered[0] ?? db.videos[0];

  const categories = Array.from(new Set(db.videos.map((v) => v.categorySlug)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-[#E31B32] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#E31B32]">E NEWS 24 Broadcast Desk</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">Video News & Ground Reports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Interactive video player simulation (no real live broadcast is running in this demo prototype).
          </p>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setCategory('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold shrink-0 ${
              category === 'all' ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            All ({db.videos.length})
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize shrink-0 ${
                category === c ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="relative aspect-video bg-[#101828]">
              <img src={active.thumbnail} alt={active.title} className="h-full w-full object-cover opacity-85" />
              {playingSim ? (
                <div className="absolute inset-0 bg-[#101828]/90 flex flex-col items-center justify-center p-6 text-center text-white">
                  <span className="rounded-full bg-[#E31B32] px-3 py-1 text-[10px] font-black uppercase tracking-widest mb-3">
                    Simulated Player Preview
                  </span>
                  <h3 className="text-lg font-extrabold max-w-lg">{active.title}</h3>
                  <p className="text-xs text-slate-300 mt-2 max-w-md">
                    In production, YouTube embeds or client-provided HLS stream URLs play here automatically.
                  </p>
                  <button
                    onClick={() => setPlayingSim(false)}
                    className="mt-5 rounded-lg bg-white text-[#101828] px-4 py-2 text-xs font-bold hover:bg-blue-50"
                  >
                    Stop Preview
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setPlayingSim(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                  aria-label="Play simulated video"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E31B32] text-white shadow-2xl">
                    <IconPlay size={28} />
                  </span>
                  <span className="mt-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold text-white">
                    Click to Simulate Playback ({active.duration})
                  </span>
                </button>
              )}
              <span className="absolute top-3 left-3 rounded bg-[#101828]/85 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
                Demo Video Embed
              </span>
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#1746A2] uppercase">
                <span>{active.categorySlug}</span>
                <span>•</span>
                <span>{active.state}</span>
                <span>•</span>
                <span className="text-slate-500 font-medium">{formatDateShort(active.publishedAt)}</span>
              </div>
              <h2 className="mt-2 text-xl font-black text-[#101828]">{active.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{active.description}</p>
              <p className="mt-3 text-xs font-semibold text-slate-400">{formatCompactNumber(active.views)} demo views</p>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#101828] border-b border-slate-200 pb-2 mb-3">
              Up Next ({filtered.length})
            </h3>
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {filtered.map((vid) => (
                <button
                  key={vid.id}
                  onClick={() => {
                    setActiveId(vid.id);
                    setPlayingSim(false);
                  }}
                  className={`w-full text-left flex gap-3 rounded-xl p-2 transition-colors ${
                    vid.id === active.id ? 'bg-blue-50 ring-1 ring-[#1746A2]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                    <img src={vid.thumbnail} alt="" className="h-full w-full object-cover" />
                    <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[9px] font-bold text-white">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#101828] line-clamp-2 leading-snug">{vid.title}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{formatCompactNumber(vid.views)} views</p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function VideosPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading videos...</div>}>
      <VideosInner />
    </Suspense>
  );
}
