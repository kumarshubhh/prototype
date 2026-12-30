'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { ConfirmDialog, StatusBadge } from '@/components/common/CommonUI';
import { formatDateShort } from '@/lib/utils/format';
import { IconCheck, IconEdit, IconEye, IconPlus, IconSearch, IconTrash, IconX } from '@/components/common/Icons';

type FilterTab = 'all' | 'draft' | 'pending' | 'approved' | 'published' | 'rejected' | 'scheduled' | 'breaking' | 'featured';

export function NewsManagerClient() {
  const params = useSearchParams();
  const initialStatus = (params.get('status') as FilterTab | null) ?? 'all';
  const { db, deleteArticle, transitionArticleStatus, toast } = useAppStore();

  const [filter, setFilter] = useState<FilterTab>(initialStatus);
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; headline: string } | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; headline: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.articles
      .filter((a) => {
        if (filter === 'all') return true;
        if (filter === 'breaking') return a.isBreaking;
        if (filter === 'featured') return a.isFeatured;
        return a.status === filter;
      })
      .filter((a) =>
        !q
          ? true
          : a.headline.toLowerCase().includes(q) ||
            a.reporterName.toLowerCase().includes(q) ||
            a.categorySlug.toLowerCase().includes(q) ||
            (a.districtSlug ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [db.articles, filter, query]);

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const res = transitionArticleStatus(rejectTarget.id, 'rejected', { rejectionReason: rejectReason });
    if (!res.ok) {
      toast(res.error ?? 'Rejection reason required', 'error');
      return;
    }
    setRejectTarget(null);
    setRejectReason('');
  };

  const tabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: `All (${db.articles.length})` },
    { id: 'pending', label: `Pending (${db.articles.filter((a) => a.status === 'pending').length})` },
    { id: 'published', label: `Published (${db.articles.filter((a) => a.status === 'published').length})` },
    { id: 'draft', label: 'Draft' },
    { id: 'approved', label: 'Approved' },
    { id: 'scheduled', label: 'Scheduled' },
    { id: 'rejected', label: 'Rejected' },
    { id: 'breaking', label: 'Breaking' },
    { id: 'featured', label: 'Featured' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headline, reporter, district..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <Link
          href="/admin/news/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1746A2] px-4 py-2 text-xs font-bold text-white hover:bg-[#10347A]"
        >
          <IconPlus size={15} /> Add New Article
        </Link>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              filter === tab.id
                ? 'bg-[#101828] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Article</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">State / District</th>
              <th className="px-3 py-3">Reporter</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                  No articles match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((art) => (
                <tr key={art.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-center gap-3">
                      <img src={art.featuredImage} alt="" className="h-11 w-16 rounded-lg object-cover shrink-0 border border-slate-200" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#101828] line-clamp-1">{art.headline}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          {art.isBreaking && <span className="rounded bg-[#E31B32] px-1.5 text-[9px] font-black text-white">BREAKING</span>}
                          {art.isFeatured && <span className="rounded bg-blue-100 px-1.5 text-[9px] font-bold text-[#1746A2]">FEATURED</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 capitalize font-semibold text-slate-700">{art.categorySlug}</td>
                  <td className="px-3 py-3 text-slate-600">
                    <span className="font-bold">{art.state}</span>
                    {art.districtSlug && <span className="block text-[10px] text-slate-400 capitalize">{art.districtSlug.replace(/-/g, ' ')}</span>}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{art.reporterName}</td>
                  <td className="px-3 py-3"><StatusBadge status={art.status} /></td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDateShort(art.publishedAt ?? art.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/news/${art.slug}`} target="_blank" className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100" title="View Public">
                        <IconEye size={14} />
                      </Link>
                      <Link href={`/admin/news/${art.id}/edit`} className="rounded-lg border border-slate-200 p-1.5 text-[#1746A2] hover:bg-blue-50" title="Edit / Review">
                        <IconEdit size={14} />
                      </Link>
                      {art.status === 'pending' && (
                        <>
                          <button
                            onClick={() => transitionArticleStatus(art.id, 'approved')}
                            className="rounded-lg bg-blue-50 border border-blue-200 p-1.5 text-blue-700 hover:bg-blue-100"
                            title="Approve"
                          >
                            <IconCheck size={14} />
                          </button>
                          <button
                            onClick={() => setRejectTarget({ id: art.id, headline: art.headline })}
                            className="rounded-lg bg-red-50 border border-red-200 p-1.5 text-[#E31B32] hover:bg-red-100"
                            title="Reject"
                          >
                            <IconX size={14} />
                          </button>
                        </>
                      )}
                      {art.status === 'published' ? (
                        <button
                          onClick={() => transitionArticleStatus(art.id, 'draft')}
                          className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          onClick={() => transitionArticleStatus(art.id, 'published')}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteTarget({ id: art.id, headline: art.headline })}
                        className="rounded-lg border border-red-200 p-1.5 text-[#E31B32] hover:bg-red-50"
                        title="Delete"
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Permanently delete "${deleteTarget?.headline ?? ''}" from demo storage?`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteArticle(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject Submission"
        message={`Enter a rejection reason for "${rejectTarget?.headline ?? ''}".`}
        confirmLabel="Reject Article"
        danger
        onCancel={() => {
          setRejectTarget(null);
          setRejectReason('');
        }}
        onConfirm={handleConfirmReject}
      >
        <textarea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Reason for rejection (visible to reporter)..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </ConfirmDialog>
    </div>
  );
}
