'use client';

import React, { useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { AreaViewsChart, BarPublishChart, HorizontalBarList } from '@/components/common/Charts';
import { formatCompactNumber } from '@/lib/utils/format';

export default function AdminAnalyticsPage() {
  const { db } = useAppStore();

  const totalViews = db.articles.reduce((s, a) => s + a.views, 0);
  const totalShares = db.articles.reduce((s, a) => s + a.shares, 0);

  const byDistrict = useMemo(() => {
    const map: Record<string, number> = {};
    db.articles.forEach((a) => {
      if (a.districtSlug) map[a.districtSlug] = (map[a.districtSlug] ?? 0) + a.views;
    });
    return Object.entries(map)
      .map(([slug, value]) => ({ label: slug.replace(/-/g, ' '), value, color: '#1746A2' }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);
  }, [db.articles]);

  const byReporter = useMemo(() => {
    return db.reporters
      .map((r) => ({
        label: r.name,
        subtitle: `(${r.state})`,
        value: db.articles.filter((a) => a.reporterId === r.id).reduce((s, a) => s + a.views, 0),
        color: '#0D9488',
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [db.reporters, db.articles]);

  const trafficSources = [
    { label: 'Organic Search (SEO)', value: 48200, color: '#1746A2' },
    { label: 'Direct & Bookmarks', value: 26400, color: '#0D9488' },
    { label: 'WhatsApp / Social Shares', value: 34100, color: '#E31B32' },
    { label: 'Mobile App Preview', value: 19800, color: '#D97706' },
  ];

  return (
    <DashboardShell role="admin" title="Analytics & Performance" breadcrumb="Analytics">
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          Demo Data Notice: Traffic figures and engagement trends below are simulated for client presentation.
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Total Article Views</p>
            <p className="mt-1 text-3xl font-black text-[#1746A2]">{formatCompactNumber(totalViews)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Total Social Shares</p>
            <p className="mt-1 text-3xl font-black text-[#E31B32]">{formatCompactNumber(totalShares)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Ad Impressions</p>
            <p className="mt-1 text-3xl font-black text-emerald-700">
              {formatCompactNumber(db.ads.reduce((s, a) => s + a.impressions, 0))}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Newsletter Subscribers</p>
            <p className="mt-1 text-3xl font-black text-[#101828]">{db.newsletterEmails.length}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-black text-[#101828] mb-3">14-Day Visitor Trajectory</h3>
            <AreaViewsChart
              data={[
                { label: 'D1', value: 38000 },
                { label: 'D3', value: 44000 },
                { label: 'D5', value: 41200 },
                { label: 'D7', value: 58900 },
                { label: 'D9', value: 62400 },
                { label: 'D11', value: 71000 },
                { label: 'D14', value: 79400 },
              ]}
            />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-black text-[#101828] mb-3">Articles by Status</h3>
            <BarPublishChart
              color="#E31B32"
              data={['published', 'pending', 'draft', 'approved', 'rejected', 'scheduled'].map((st) => ({
                label: st,
                value: db.articles.filter((a) => a.status === st).length,
              }))}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-black text-[#101828] mb-4">Top Districts by Views</h3>
            <HorizontalBarList items={byDistrict} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-black text-[#101828] mb-4">Top Reporters</h3>
            <HorizontalBarList items={byReporter} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-black text-[#101828] mb-4">Traffic Sources</h3>
            <HorizontalBarList items={trafficSources} />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
