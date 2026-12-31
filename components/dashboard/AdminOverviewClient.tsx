'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { StatusBadge } from '@/components/common/CommonUI';
import { AreaViewsChart, BarPublishChart, HorizontalBarList } from '@/components/common/Charts';
import { formatCompactNumber, formatRelativeTime } from '@/lib/utils/format';
import { IconArrowUpRight, IconPlus } from '@/components/common/Icons';

export function AdminOverviewClient() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();

  const stats = useMemo(() => {
    const published = db.articles.filter((a) => a.status === 'published');
    const pending = db.articles.filter((a) => a.status === 'pending');
    const draft = db.articles.filter((a) => a.status === 'draft');
    const totalViews = db.articles.reduce((sum, a) => sum + a.views, 0);
    return {
      totalNews: db.articles.length,
      publishedCount: published.length,
      pendingCount: pending.length,
      draftCount: draft.length,
      reportersCount: db.reporters.length,
      categoriesCount: db.categories.length,
      totalViews,
      todayVisitors: 18420 + Math.round(published.length * 140),
    };
  }, [db.articles, db.reporters.length, db.categories.length]);

  const viewsTrend = [
    { label: 'Mon', value: 42800 },
    { label: 'Tue', value: 48200 },
    { label: 'Wed', value: 53400 },
    { label: 'Thu', value: 49900 },
    { label: 'Fri', value: 64100 },
    { label: 'Sat', value: 71800 },
    { label: 'Sun', value: 79400 },
  ];

  const publishTrend = [
    { label: 'UP', value: db.articles.filter((a) => a.state === 'UP').length },
    { label: 'UK', value: db.articles.filter((a) => a.state === 'UK').length },
    { label: 'National', value: db.articles.filter((a) => a.state === 'NATIONAL').length },
    { label: 'Global', value: db.articles.filter((a) => a.state === 'INTERNATIONAL').length },
  ];

  const topCategories = useMemo(() => {
    return db.categories
      .map((c) => ({
        label: c.name,
        color: c.color,
        value: db.articles
          .filter((a) => a.categorySlug === c.slug)
          .reduce((sum, a) => sum + a.views, 0),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [db.categories, db.articles]);

  const pendingQueue = db.articles.filter((a) => a.status === 'pending').slice(0, 5);
  const topArticles = [...db.articles]
    .filter((a) => a.status === 'published')
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#101828] to-[#1746A2] p-5 text-white shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">Editorial Command Center</p>
          <h2 className="text-xl font-black mt-0.5">G NEWS 24 UK & UP Operations</h2>
          <p className="text-xs text-blue-100/85 mt-1">
            Simulated demo analytics • All workflow actions persist in localStorage.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/news?status=pending" className="rounded-xl bg-[#E31B32] px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
            {lang === 'hi' ? `समीक्षा लंबित (${stats.pendingCount})` : `Review Pending (${stats.pendingCount})`}
          </Link>
          <Link href="/admin/news/new" className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#101828] hover:bg-blue-50">
            <IconPlus size={14} /> {t.dashboard.adminNav.addNews}
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: lang === 'hi' ? 'कुल समाचार' : 'Total News', value: stats.totalNews, tone: 'text-[#101828]' },
          { label: lang === 'hi' ? 'प्रकाशित समाचार' : 'Published News', value: stats.publishedCount, tone: 'text-emerald-700' },
          { label: lang === 'hi' ? 'स्वीकृति लंबित' : 'Pending Approvals', value: stats.pendingCount, tone: 'text-amber-600' },
          { label: lang === 'hi' ? 'ड्राफ़्ट लेख' : 'Draft Articles', value: stats.draftCount, tone: 'text-slate-600' },
          { label: lang === 'hi' ? 'कुल रिपोर्टर' : 'Total Reporters', value: stats.reportersCount, tone: 'text-[#1746A2]' },
          { label: lang === 'hi' ? 'कुल श्रेणियाँ' : 'Total Categories', value: stats.categoriesCount, tone: 'text-indigo-700' },
          { label: lang === 'hi' ? 'कुल व्यूज़ (डेमो)' : 'Total Views (Demo)', value: formatCompactNumber(stats.totalViews), tone: 'text-[#E31B32]' },
          { label: lang === 'hi' ? 'आज के दर्शक' : "Today's Visitors", value: formatCompactNumber(stats.todayVisitors), tone: 'text-teal-700' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{kpi.label}</p>
            <p className={`mt-2 text-2xl sm:text-3xl font-black ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-[#101828]">Weekly Reader Views (Demo)</h3>
            <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              +18.4% WoW
            </span>
          </div>
          <AreaViewsChart data={viewsTrend} />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-black text-[#101828] mb-3">Articles by Desk</h3>
          <BarPublishChart data={publishTrend} />
        </div>
      </div>

      {/* Pending Queue + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-[#101828]">Pending Editorial Approvals</h3>
            <Link href="/admin/news?status=pending" className="text-xs font-bold text-[#1746A2] hover:underline">
              Open Queue →
            </Link>
          </div>
          {pendingQueue.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">All submitted stories have been reviewed!</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingQueue.map((art) => (
                <div key={art.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-[#101828] truncate">{art.headline}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {art.reporterName} • {art.state} • {formatRelativeTime(art.createdAt)}
                    </p>
                  </div>
                  <Link
                    href={`/admin/news/${art.id}/edit`}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#1746A2] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#10347A]"
                  >
                    Review <IconArrowUpRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-black text-[#101828] mb-4">Category Views Performance</h3>
          <HorizontalBarList items={topCategories} />
        </div>
      </div>

      {/* Top Articles + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-black text-[#101828] mb-3">Top Performing Articles</h3>
          <div className="divide-y divide-slate-100">
            {topArticles.map((art) => (
              <div key={art.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <Link href={`/news/${art.slug}`} className="text-xs font-bold text-[#101828] hover:text-[#1746A2] truncate block">
                    {art.headline}
                  </Link>
                  <p className="text-[10px] text-slate-400">{art.reporterName} • {art.categorySlug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={art.status} />
                  <span className="text-xs font-black text-[#1746A2] w-14 text-right">{formatCompactNumber(art.views)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-black text-[#101828] mb-3">Recent Activity Log</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {db.activities.slice(0, 8).map((act) => (
              <div key={act.id} className="border-l-2 border-[#1746A2] pl-3 py-0.5">
                <p className="text-xs font-bold text-[#101828]">
                  {act.action} <span className="font-normal text-slate-500">by {act.actor}</span>
                </p>
                <p className="text-[11px] text-slate-500 truncate">{act.detail}</p>
                <p className="text-[10px] text-slate-400">{formatRelativeTime(act.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
