'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { ConfirmDialog } from '@/components/common/CommonUI';
import { IconRefresh } from '@/components/common/Icons';

export default function AdminSettingsPage() {
  const { db, updateSeoConfig, resetDemoData, restoreSampleArticles, clearBookmarks } = useAppStore();
  const [form, setForm] = useState(db.seo);
  const [confirmType, setConfirmType] = useState<'reset' | 'articles' | 'bookmarks' | null>(null);

  const handleSaveSeo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSeoConfig(form);
  };

  return (
    <DashboardShell role="admin" title="SEO & Demo Data Controls" breadcrumb="Settings">
      <div className="space-y-6">
        <form onSubmit={handleSaveSeo} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-black text-[#101828]">Global SEO & Portal Identity</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Site Name</label>
              <input value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Canonical Base URL</label>
              <input value={form.canonicalBaseUrl} onChange={(e) => setForm({ ...form, canonicalBaseUrl: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Default Meta Title</label>
              <input value={form.defaultTitle} onChange={(e) => setForm({ ...form, defaultTitle: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Default Meta Description</label>
              <textarea rows={2} value={form.defaultDescription} onChange={(e) => setForm({ ...form, defaultDescription: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Contact Email</label>
              <input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">GA4 Measurement ID (Demo)</label>
              <input value={form.gaMeasurementId} onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
            </div>
          </div>
          <button type="submit" className="rounded-xl bg-[#1746A2] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#10347A]">
            Save SEO Settings
          </button>
        </form>

        {/* Demo Controls */}
        <div className="rounded-2xl border border-red-200 bg-white p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-[#E31B32]">
            <IconRefresh size={18} />
            <h2 className="text-sm font-black uppercase tracking-wider">Demo Database Reset Controls</h2>
          </div>
          <p className="text-xs text-slate-600">
            All prototype changes are persisted in browser <code>localStorage</code>. Use these safe reset controls to restore clean demo state without duplicate entries.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setConfirmType('articles')} className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
              Restore Sample Articles
            </button>
            <button onClick={() => setConfirmType('bookmarks')} className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
              Clear Demo Bookmarks
            </button>
            <button onClick={() => setConfirmType('reset')} className="rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
              Reset Entire Demo Database
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmType !== null}
        title="Confirm Demo Reset"
        message={
          confirmType === 'reset'
            ? 'This will restore all articles, categories, all 88 districts, ads, notifications, and settings to the clean initial seed dataset.'
            : confirmType === 'articles'
            ? 'Restore the original sample articles and homepage slots without duplicates?'
            : 'Clear all saved reader bookmarks from local storage?'
        }
        confirmLabel="Yes, Proceed"
        danger={confirmType === 'reset'}
        onCancel={() => setConfirmType(null)}
        onConfirm={() => {
          if (confirmType === 'reset') resetDemoData();
          else if (confirmType === 'articles') restoreSampleArticles();
          else if (confirmType === 'bookmarks') clearBookmarks();
          setConfirmType(null);
        }}
      />
    </DashboardShell>
  );
}
