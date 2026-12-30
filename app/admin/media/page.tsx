'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus, IconSearch, IconTrash } from '@/components/common/Icons';

export default function AdminMediaPage() {
  const { db, addMediaAsset, deleteMediaAsset, toast } = useAppStore();
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'banner' | 'video_thumb'>('all');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'image' | 'banner' | 'video_thumb'>('image');

  const filtered = db.media
    .filter((m) => (filterType === 'all' ? true : m.type === filterType))
    .filter((m) => !query.trim() || m.title.toLowerCase().includes(query.toLowerCase()));

  const handleUploadSim = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addMediaAsset({
      title: title || 'New Editorial Graphic',
      fileName: `upload-${Date.now().toString().slice(-4)}.svg`,
      type,
      url: '/images/art-studio.svg',
      dimensions: '800×450',
      sizeLabel: '22 KB',
      uploadedBy: 'Admin (Demo)',
    });
    if (!res.ok) toast(res.error ?? 'Upload failed', 'error');
    else setTitle('');
  };

  return (
    <DashboardShell role="admin" title="Media Library" breadcrumb="Media">
      <div className="space-y-6">
        <form onSubmit={handleUploadSim} className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Asset title (local upload simulation)..." className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            <option value="image">Editorial Image</option>
            <option value="banner">Ad Banner</option>
            <option value="video_thumb">Video Thumbnail</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white">
            <IconPlus size={14} /> Simulate Upload
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <IconSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search assets..." className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs" />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'image', 'banner', 'video_thumb'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${filterType === t ? 'bg-[#101828] text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <img src={m.url} alt={m.title} className="h-32 w-full object-cover" />
              <div className="p-3">
                <p className="text-xs font-bold text-[#101828] truncate">{m.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{m.dimensions} • {m.sizeLabel}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600">{m.type}</span>
                  <button onClick={() => deleteMediaAsset(m.id)} className="text-[#E31B32] p-1 hover:bg-red-50 rounded">
                    <IconTrash size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
