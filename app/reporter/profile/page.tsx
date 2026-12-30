'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';

export default function ReporterProfilePage() {
  const { db, currentUser } = useAppStore();
  const rep = db.reporters.find((r) => r.id === (currentUser?.reporterId ?? 'rep-1')) ?? db.reporters[0];
  const dist = db.districts.find((d) => d.slug === rep?.districtSlug);
  const myArticles = db.articles.filter((a) => a.reporterId === rep?.id);

  return (
    <DashboardShell role="reporter" title="Reporter Profile" breadcrumb="Profile">
      <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="h-24 bg-gradient-to-r from-[#101828] to-[#1746A2]" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex items-end gap-4">
            <img src={rep?.avatar ?? '/images/art-studio.svg'} alt={rep?.name} className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-md" />
            <div className="pb-1">
              <h2 className="text-xl font-black text-[#101828]">{rep?.name}</h2>
              <p className="text-xs font-bold text-[#1746A2] font-mono">{rep?.reporterCode}</p>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-600 leading-relaxed">{rep?.bio}</p>

          <div className="mt-5 grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Email</p>
              <p className="font-bold text-[#101828] mt-0.5">{rep?.email}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Phone</p>
              <p className="font-bold text-[#101828] mt-0.5">{rep?.phone}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Assigned State</p>
              <p className="font-bold text-[#101828] mt-0.5">{rep?.state === 'UP' ? 'Uttar Pradesh' : 'Uttarakhand'}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Assigned District</p>
              <p className="font-bold text-[#101828] mt-0.5">{dist?.name ?? rep?.districtSlug}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Account Status</p>
              <p className="font-bold text-emerald-700 uppercase mt-0.5">{rep?.status}</p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] p-3">
              <p className="text-[10px] font-bold uppercase text-slate-400">Total Stories Filed</p>
              <p className="font-bold text-[#101828] mt-0.5">{myArticles.length}</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
