'use client';

import React, { useMemo, useState } from 'react';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconChevronLeft, IconChevronRight, IconX } from '@/components/common/Icons';

export default function GalleryPage() {
  const { db } = useAppStore();
  const [category, setCategory] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(
    () =>
      category === 'all'
        ? db.gallery
        : db.gallery.filter((g) => g.categorySlug === category),
    [db.gallery, category]
  );

  const categories = Array.from(new Set(db.gallery.map((g) => g.categorySlug)));
  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-[#1746A2] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#1746A2]">Visual Journalism</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">Photo Gallery</h1>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setCategory('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold shrink-0 ${
              category === 'all' ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            All ({db.gallery.length})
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

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => setLightboxIdx(idx)}
            className="group text-left overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-all"
          >
            <div className="aspect-[4/3] overflow-hidden bg-slate-900">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-3.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1746A2]">{item.categorySlug}</span>
              <h2 className="mt-0.5 text-sm font-extrabold text-[#101828] line-clamp-1">{item.title}</h2>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {activeItem && lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 right-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <IconX size={22} />
          </button>
          <button
            onClick={() => setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
            aria-label="Previous image"
          >
            <IconChevronLeft size={24} />
          </button>
          <div className="max-w-4xl w-full text-center">
            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              className="w-full max-h-[70vh] object-contain rounded-xl mx-auto"
            />
            <div className="mt-4 text-white">
              <h3 className="text-lg font-black">{activeItem.title}</h3>
              <p className="text-sm text-slate-300 mt-1">{activeItem.caption}</p>
              <p className="text-xs text-slate-400 mt-1.5">
                Photo by {activeItem.photographer} • {activeItem.publishedAt} ({lightboxIdx + 1} / {filtered.length})
              </p>
            </div>
          </div>
          <button
            onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
            aria-label="Next image"
          >
            <IconChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
