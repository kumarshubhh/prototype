'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { AD_PLACEMENT_META } from '@/constants';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import type { AdPlacement } from '@/types';
import { formatCompactNumber } from '@/lib/utils/format';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminAdsPage() {
  const { db, upsertAd, deleteAd, toggleAdActive, toast } = useAppStore();
  const [title, setTitle] = useState('');
  const [advertiser, setAdvertiser] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('homepage_top');
  const [imageUrl, setImageUrl] = useState('/images/art-business.svg');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertAd({
      title,
      advertiser,
      placement,
      imageUrl,
      targetUrl: '/advertise',
      startDate: '2026-12-30',
      endDate: '2027-03-30',
      active: true,
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setTitle('');
      setAdvertiser('');
    }
  };

  return (
    <DashboardShell role="admin" title="Advertisement Management" breadcrumb="Ads">
      <div className="space-y-6">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Campaign Headline" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required value={advertiser} onChange={(e) => setAdvertiser(e.target.value)} placeholder="Advertiser Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <select value={placement} onChange={(e) => setPlacement(e.target.value as AdPlacement)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            {Object.entries(AD_PLACEMENT_META).map(([k, m]) => (
              <option key={k} value={k}>{m.label}</option>
            ))}
          </select>
          <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            <option value="/images/art-business.svg">Business Creative</option>
            <option value="/images/art-tech.svg">Tech Creative</option>
            <option value="/images/art-infra.svg">Infrastructure Creative</option>
            <option value="/images/art-tourism.svg">Tourism Creative</option>
            <option value="/images/art-education.svg">Education Creative</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] text-xs font-bold text-white py-2">
            <IconPlus size={14} /> Add Campaign
          </button>
        </form>

        <div className="grid md:grid-cols-2 gap-4">
          {db.ads.map((ad) => (
            <div key={ad.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex gap-4">
              <img src={ad.imageUrl} alt={ad.title} className="h-20 w-28 rounded-xl object-cover shrink-0 border border-slate-200" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1746A2]">
                    {AD_PLACEMENT_META[ad.placement].label}
                  </span>
                  <button onClick={() => deleteAd(ad.id)} className="text-[#E31B32] p-1 hover:bg-red-50 rounded">
                    <IconTrash size={14} />
                  </button>
                </div>
                <p className="text-sm font-extrabold text-[#101828] mt-1 truncate">{ad.title}</p>
                <p className="text-[11px] text-slate-500">{ad.advertiser} • {ad.startDate} → {ad.endDate}</p>
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    {formatCompactNumber(ad.impressions)} impr • {formatCompactNumber(ad.clicks)} clicks (demo)
                  </span>
                  <button
                    onClick={() => toggleAdActive(ad.id)}
                    className={`rounded-full px-3 py-0.5 font-bold ${ad.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}
                  >
                    {ad.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
