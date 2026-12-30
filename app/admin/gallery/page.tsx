'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminGalleryPage() {
  const { db, upsertGalleryItem, deleteGalleryItem, toast } = useAppStore();
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/art-varanasi.svg');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertGalleryItem({
      title,
      caption: caption || 'Photo desk submission.',
      categorySlug: 'tourism',
      state: 'UP',
      imageUrl,
      photographer: 'Admin Desk',
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setTitle('');
      setCaption('');
    }
  };

  return (
    <DashboardShell role="admin" title="Photo Gallery Management" breadcrumb="Gallery">
      <div className="space-y-6">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Photo Title" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            <option value="/images/art-varanasi.svg">Varanasi Ghats</option>
            <option value="/images/art-lucknow.svg">Lucknow Capital</option>
            <option value="/images/art-dehradun.svg">Dehradun Peaks</option>
            <option value="/images/art-tourism.svg">Devbhoomi Trail</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] text-xs font-bold text-white py-2">
            <IconPlus size={14} /> Add Photo
          </button>
        </form>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {db.gallery.map((g) => (
            <div key={g.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <img src={g.imageUrl} alt={g.title} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#101828] truncate">{g.title}</p>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{g.caption}</p>
                </div>
                <button onClick={() => deleteGalleryItem(g.id)} className="text-[#E31B32] p-1 hover:bg-red-50 rounded shrink-0">
                  <IconTrash size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
