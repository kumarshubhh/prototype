'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { formatDateTime } from '@/lib/utils/format';
import { IconCheck, IconTrash, IconX } from '@/components/common/Icons';

export default function AdminCommentsPage() {
  const { db, updateCommentStatus, deleteComment } = useAppStore();

  return (
    <DashboardShell role="admin" title="Comment Moderation" breadcrumb="Comments">
      <div className="space-y-3">
        {db.comments.map((c) => (
          <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#101828]">{c.authorName}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  c.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : c.status === 'rejected' ? 'bg-red-50 text-[#E31B32]' : 'bg-amber-50 text-amber-700'
                }`}>
                  {c.status}
                </span>
                <span className="text-[10px] text-slate-400">{formatDateTime(c.createdAt)}</span>
              </div>
              <p className="text-xs text-slate-700 mt-1.5">{c.content}</p>
              <p className="text-[10px] text-slate-400 mt-1">On: {c.articleTitle}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={() => updateCommentStatus(c.id, 'approved')} className="rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-100" title="Approve">
                <IconCheck size={14} />
              </button>
              <button onClick={() => updateCommentStatus(c.id, 'rejected')} className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-amber-700 hover:bg-amber-100" title="Reject">
                <IconX size={14} />
              </button>
              <button onClick={() => deleteComment(c.id)} className="rounded-lg bg-red-50 border border-red-200 p-2 text-[#E31B32] hover:bg-red-100" title="Delete">
                <IconTrash size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
