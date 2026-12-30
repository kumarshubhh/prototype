'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { StatusBadge } from '@/components/common/CommonUI';
import { formatDateShort } from '@/lib/utils/format';
import { IconEdit, IconEye, IconPlus } from '@/components/common/Icons';

export default function ReporterArticlesPage() {
  const { db, currentUser, transitionArticleStatus } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'draft' | 'pending' | 'published' | 'rejected'>('all');

  const repId = currentUser?.reporterId ?? 'rep-1';
  const mine = db.articles
    .filter((a) => a.reporterId === repId)
    .filter((a) => (filter === 'all' ? true : a.status === filter))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <DashboardShell role="reporter" title="My Articles" breadcrumb="Submissions">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'pending', 'published', 'rejected', 'draft'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize shrink-0 ${
                  filter === tab ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <Link href="/reporter/submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-bold text-white">
            <IconPlus size={14} /> Submit News
          </Link>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left min-w-[740px] text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Article Title</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Admin Feedback</th>
                <th className="px-3 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mine.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                    No submissions in this category yet.
                  </td>
                </tr>
              ) : (
                mine.map((art) => (
                  <tr key={art.id}>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="font-bold text-[#101828] line-clamp-1">{art.headline}</p>
                      <p className="text-[10px] text-slate-400">{art.categorySlug} • {art.state}</p>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={art.status} /></td>
                    <td className="px-3 py-3 max-w-xs text-[11px] text-red-700">
                      {art.rejectionReason ? art.rejectionReason : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDateShort(art.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {art.status === 'published' ? (
                          <Link
                            href={`/news/${art.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#1746A2] hover:bg-blue-50"
                          >
                            <IconEye size={13} /> View Live
                          </Link>
                        ) : (
                          <>
                            <Link
                              href={`/reporter/articles/${art.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                            >
                              <IconEdit size={13} /> Edit
                            </Link>
                            {(art.status === 'draft' || art.status === 'rejected') && (
                              <button
                                onClick={() => transitionArticleStatus(art.id, 'pending')}
                                className="rounded-lg bg-[#1746A2] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#10347A]"
                              >
                                {art.status === 'rejected' ? 'Resubmit' : 'Submit'}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
