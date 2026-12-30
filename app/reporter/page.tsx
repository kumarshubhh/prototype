'use client';

import React from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { StatusBadge } from '@/components/common/CommonUI';
import { formatRelativeTime } from '@/lib/utils/format';
import { IconEdit, IconPlus } from '@/components/common/Icons';

export default function ReporterDashboardPage() {
  const { db, currentUser } = useAppStore();
  const repId = currentUser?.reporterId ?? 'rep-1';
  const myArticles = db.articles.filter((a) => a.reporterId === repId);

  const pending = myArticles.filter((a) => a.status === 'pending');
  const published = myArticles.filter((a) => a.status === 'published');
  const rejected = myArticles.filter((a) => a.status === 'rejected');
  const drafts = myArticles.filter((a) => a.status === 'draft');

  return (
    <DashboardShell role="reporter" title="Reporter Dashboard" breadcrumb="Overview">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#1746A2] to-[#101828] p-6 text-white">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">Field Journalist Desk</p>
            <h2 className="text-xl font-black mt-0.5">Welcome, {currentUser?.name ?? 'Reporter'}</h2>
            <p className="text-xs text-blue-100/90 mt-1">
              Submit verified ground reports for admin review. Direct publishing is restricted to Chief Editors.
            </p>
          </div>
          <Link
            href="/reporter/submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E31B32] px-5 py-2.5 text-xs font-bold text-white hover:bg-red-700 shrink-0"
          >
            <IconPlus size={15} /> Submit News Story
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Submissions', value: myArticles.length, color: 'text-[#101828]' },
            { label: 'Pending Review', value: pending.length, color: 'text-amber-600' },
            { label: 'Published Live', value: published.length, color: 'text-emerald-700' },
            { label: 'Returned / Rejected', value: rejected.length, color: 'text-[#E31B32]' },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.label}</p>
              <p className={`mt-2 text-3xl font-black ${k.color}`}>{k.value}</p>
            </div>
          ))}
        </div>

        {rejected.length > 0 && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 space-y-3">
            <h3 className="text-sm font-black text-[#E31B32]">Action Required: Rejected Stories</h3>
            {rejected.map((art) => (
              <div key={art.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white border border-red-100 p-4">
                <div>
                  <p className="text-xs font-extrabold text-[#101828]">{art.headline}</p>
                  <p className="text-xs text-red-700 mt-1">
                    <strong>Reason:</strong> {art.rejectionReason ?? 'Needs factual revision.'}
                  </p>
                </div>
                <Link
                  href={`/reporter/articles/${art.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1746A2] px-3 py-1.5 text-xs font-bold text-white shrink-0"
                >
                  <IconEdit size={13} /> Edit & Resubmit
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-[#101828]">Recent Submissions ({drafts.length} drafts)</h3>
            <Link href="/reporter/articles" className="text-xs font-bold text-[#1746A2] hover:underline">
              View All My Articles →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myArticles.slice(0, 6).map((art) => (
              <div key={art.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#101828] truncate">{art.headline}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {art.categorySlug} • Updated {formatRelativeTime(art.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={art.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
