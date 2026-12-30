'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminVideosPage() {
  const { db, upsertVideo, deleteVideo, toast } = useAppStore();
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('04:30');
  const [categorySlug, setCategorySlug] = useState('politics');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertVideo({
      title,
      description: 'Editorial video report added via Admin CMS demo.',
      categorySlug,
      state: 'UP',
      thumbnail: '/images/art-studio.svg',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      duration,
      featured: false,
      isLiveSimulation: true,
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else setTitle('');
  };

  return (
    <DashboardShell role="admin" title="Video Management" breadcrumb="Videos">
      <div className="space-y-6">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video Title" className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="04:30" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] text-xs font-bold text-white py-2">
            <IconPlus size={14} /> Add Video
          </button>
          <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            {db.categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </form>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {db.videos.map((v) => (
            <div key={v.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <img src={v.thumbnail} alt={v.title} className="aspect-video w-full object-cover" />
              <div className="p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#101828] line-clamp-2">{v.title}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{v.categorySlug} • {v.duration}</p>
                </div>
                <button onClick={() => deleteVideo(v.id)} className="text-[#E31B32] p-1 hover:bg-red-50 rounded shrink-0">
                  <IconTrash size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
