'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { ConfirmDialog } from '@/components/common/CommonUI';
import { formatCompactNumber, formatDateTime } from '@/lib/utils/format';
import { IconEdit, IconPlay, IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminLivePage() {
  const { db, startBroadcastLive, endBroadcastLive, cancelBroadcast, deleteBroadcast } = useAppStore();
  const { lang, t } = useI18n();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const active = db.broadcasts.find((b) => b.status === 'live');
  const scheduledCount = db.broadcasts.filter((b) => b.status === 'scheduled').length;
  const endedCount = db.broadcasts.filter((b) => b.status === 'ended').length;

  return (
    <DashboardShell role="admin" title={t.dashboard.adminNav.live} breadcrumb="Live Broadcasting">
      <div className="space-y-6">
        {/* Active Broadcast Card */}
        {active ? (
          <div className="rounded-2xl bg-[#101828] text-white p-5 sm:p-6 shadow-md flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center min-w-0">
              <img src={active.thumbnail} alt="" className="h-24 w-40 rounded-xl object-cover shrink-0 border border-white/15" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#E31B32] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    {t.home.liveBadge}
                  </span>
                  <span className="text-[11px] text-blue-300 font-semibold">
                    {formatCompactNumber(active.demoViewerCount)} {t.live.simulatedViewers}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-black leading-snug">
                  {lang === 'hi' ? active.titleHi || active.titleEn : active.titleEn}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Provider: {active.provider.toUpperCase()} • Started {formatDateTime(active.startedAt)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/live" target="_blank" className="rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/20">
                View Public /live
              </Link>
              <button
                onClick={() => endBroadcastLive(active.id)}
                className="rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-black hover:bg-red-700"
              >
                End Live Broadcast
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-black uppercase text-slate-600">
                {t.dashboard.status.offline}
              </span>
              <h2 className="mt-2 text-lg font-black text-[#101828]">No active broadcast</h2>
              <p className="text-xs text-slate-500">Click Start Live on any scheduled broadcast below or create a new broadcast.</p>
            </div>
            <Link href="/admin/live/new" className="inline-flex items-center gap-1.5 rounded-xl bg-[#1746A2] px-5 py-2.5 text-xs font-bold text-white shrink-0">
              <IconPlus size={14} /> Create Broadcast
            </Link>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { l: 'Current Status', v: active ? 'LIVE' : 'OFFLINE', c: active ? 'text-[#E31B32]' : 'text-slate-600' },
            { l: 'Total Broadcasts', v: db.broadcasts.length, c: 'text-[#101828]' },
            { l: 'Scheduled Programmes', v: scheduledCount, c: 'text-[#1746A2]' },
            { l: 'Completed / Ended', v: endedCount, c: 'text-emerald-700' },
          ].map((k) => (
            <div key={k.l} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{k.l}</p>
              <p className={`mt-1.5 text-2xl font-black ${k.c}`}>{k.v}</p>
            </div>
          ))}
        </div>

        {/* Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/live/schedule" className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              Manage Schedule
            </Link>
            <Link href="/admin/live/updates" className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              Live Updates Feed ({db.liveUpdates.length})
            </Link>
          </div>
          <Link href="/admin/live/new" className="inline-flex items-center gap-1.5 rounded-xl bg-[#1746A2] px-4 py-2 text-xs font-bold text-white hover:bg-[#10347A]">
            <IconPlus size={14} /> Create Broadcast
          </Link>
        </div>

        {/* Broadcast Management Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left min-w-[820px] text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Broadcast</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Scheduled Time</th>
                <th className="px-3 py-3">Provider</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.broadcasts.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-center gap-3">
                      <img src={b.thumbnail} alt="" className="h-11 w-18 rounded-lg object-cover shrink-0 border border-slate-200" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#101828] line-clamp-1">{lang === 'hi' ? b.titleHi || b.titleEn : b.titleEn}</p>
                        <p className="text-[10px] text-slate-400">Anchor: {b.anchorName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 capitalize font-semibold">{b.categorySlug}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDateTime(b.scheduledAt)}</td>
                  <td className="px-3 py-3 uppercase font-mono text-[10px]">{b.provider}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      b.status === 'live'
                        ? 'bg-[#E31B32] text-white'
                        : b.status === 'scheduled'
                        ? 'bg-blue-50 text-[#1746A2]'
                        : b.status === 'ended'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {t.dashboard.status[b.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === 'live' ? (
                        <button onClick={() => endBroadcastLive(b.id)} className="rounded-lg bg-[#E31B32] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-red-700">
                          End Live
                        </button>
                      ) : (
                        <button onClick={() => startBroadcastLive(b.id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700">
                          <IconPlay size={11} /> Start Live
                        </button>
                      )}
                      {b.status === 'scheduled' && (
                        <button onClick={() => cancelBroadcast(b.id)} className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">
                          Cancel
                        </button>
                      )}
                      <Link href={`/admin/live/${b.id}/edit`} className="rounded-lg border border-slate-200 p-1.5 text-[#1746A2] hover:bg-blue-50" title="Edit">
                        <IconEdit size={13} />
                      </Link>
                      <button onClick={() => setDeleteId(b.id)} className="rounded-lg border border-red-200 p-1.5 text-[#E31B32] hover:bg-red-50" title="Delete">
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Broadcast"
        message="Remove this broadcast from the demo database?"
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteBroadcast(deleteId);
          setDeleteId(null);
        }}
      />
    </DashboardShell>
  );
}
