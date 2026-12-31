'use client';

import React from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { formatDateTime } from '@/lib/utils/format';
import { IconPlay, IconPlus } from '@/components/common/Icons';

export default function AdminLiveSchedulePage() {
  const { db, startBroadcastLive } = useAppStore();
  const { lang } = useI18n();
  const scheduled = db.broadcasts
    .filter((b) => b.status === 'scheduled' || b.status === 'live')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  return (
    <DashboardShell role="admin" title="Live Programme Schedule" breadcrumb="Schedule">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">Scheduled broadcasts appear automatically on the public /live/schedule page.</p>
          <Link href="/admin/live/new" className="inline-flex items-center gap-1 rounded-xl bg-[#1746A2] px-4 py-2 text-xs font-bold text-white">
            <IconPlus size={14} /> Schedule Broadcast
          </Link>
        </div>
        <div className="space-y-3">
          {scheduled.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img src={b.thumbnail} alt="" className="h-16 w-28 rounded-xl object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-black text-[#101828] truncate">{lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{formatDateTime(b.scheduledAt)} • {b.durationMinutes} min • {b.anchorName}</p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {b.status === 'scheduled' && (
                  <button onClick={() => startBroadcastLive(b.id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
                    <IconPlay size={12} /> Go Live
                  </button>
                )}
                <Link href={`/admin/live/${b.id}/edit`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
