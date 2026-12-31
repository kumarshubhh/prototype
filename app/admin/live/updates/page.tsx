'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { formatDateTime } from '@/lib/utils/format';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminLiveUpdatesPage() {
  const { db, upsertLiveUpdate, deleteLiveUpdate, toast } = useAppStore();
  const { lang } = useI18n();
  const [titleEn, setTitleEn] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [contentEn, setContentEn] = useState('');
  const [contentHi, setContentHi] = useState('');
  const [categorySlug, setCategorySlug] = useState('politics');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertLiveUpdate({
      broadcastId: db.broadcasts.find((b) => b.status === 'live')?.id,
      titleEn: titleEn.trim(),
      titleHi: titleHi.trim() || titleEn.trim(),
      contentEn: contentEn.trim(),
      contentHi: contentHi.trim() || contentEn.trim(),
      categorySlug,
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setTitleEn('');
      setTitleHi('');
      setContentEn('');
      setContentHi('');
    }
  };

  return (
    <DashboardShell role="admin" title="Live News Updates Feed" breadcrumb="Live Updates">
      <div className="space-y-6">
        <form onSubmit={handleAdd} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-black text-[#101828]">Post Bilingual Live Update</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Update Headline (English) *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <input value={titleHi} onChange={(e) => setTitleHi(e.target.value)} placeholder="शीर्षक (हिंदी - वैकल्पिक)" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <textarea rows={2} required value={contentEn} onChange={(e) => setContentEn(e.target.value)} placeholder="Details (English) *" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <textarea rows={2} value={contentHi} onChange={(e) => setContentHi(e.target.value)} placeholder="विवरण (हिंदी - वैकल्पिक)" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
              {db.categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
              <IconPlus size={14} /> Post Update to /live
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {db.liveUpdates.map((u) => (
            <div key={u.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex items-start justify-between gap-3 border-l-4 border-l-[#E31B32]">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400">{formatDateTime(u.createdAt)} • {u.categorySlug}</p>
                <p className="text-sm font-extrabold text-[#101828] mt-0.5">{lang === 'hi' ? u.titleHi || u.titleEn : u.titleEn}</p>
                <p className="text-xs text-slate-600 mt-1">{lang === 'hi' ? u.contentHi || u.contentEn : u.contentEn}</p>
              </div>
              <button onClick={() => deleteLiveUpdate(u.id)} className="text-[#E31B32] p-1.5 hover:bg-red-50 rounded shrink-0">
                <IconTrash size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
