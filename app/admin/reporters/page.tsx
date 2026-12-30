'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus } from '@/components/common/Icons';

export default function AdminReportersPage() {
  const { db, upsertReporter, toggleReporterStatus, toast } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'UP' | 'UK'>('UP');
  const [districtSlug, setDistrictSlug] = useState('lucknow');
  const [beat, setBeat] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertReporter({
      reporterCode: `EN24-${state}-${String(db.reporters.length + 1).padStart(3, '0')}`,
      name,
      email,
      phone: phone || '+91 98000 00000',
      state,
      districtSlug,
      beat: beat || 'General Reporting',
      bio: `Field reporter assigned to ${districtSlug.replace(/-/g, ' ')}, ${state}.`,
      avatar: '/images/art-studio.svg',
      status: 'active',
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setName('');
      setEmail('');
      setPhone('');
      setBeat('');
    }
  };

  return (
    <DashboardShell role="admin" title="Reporter Management" breadcrumb="Reporters">
      <div className="space-y-6">
        <form onSubmit={handleAdd} className="grid sm:grid-cols-3 lg:grid-cols-6 gap-2.5 rounded-2xl border border-slate-200 bg-white p-4">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Reporter Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <select value={state} onChange={(e) => setState(e.target.value as 'UP' | 'UK')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            <option value="UP">UP</option>
            <option value="UK">UK</option>
          </select>
          <select value={districtSlug} onChange={(e) => setDistrictSlug(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
            {db.districts.filter((d) => d.state === state).map((d) => (
              <option key={d.id} value={d.slug}>{d.name}</option>
            ))}
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] text-xs font-bold text-white py-2">
            <IconPlus size={14} /> Add Reporter
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left min-w-[780px] text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Reporter</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">State / District</th>
                <th className="px-3 py-3">Submitted</th>
                <th className="px-3 py-3">Published</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.reporters.map((r) => {
                const submitted = db.articles.filter((a) => a.reporterId === r.id).length;
                const pub = db.articles.filter((a) => a.reporterId === r.id && a.status === 'published').length;
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#101828]">{r.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{r.reporterCode} • {r.beat}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <p>{r.email}</p>
                      <p className="text-[10px] text-slate-400">{r.phone}</p>
                    </td>
                    <td className="px-3 py-3 capitalize">{r.state} • {r.districtSlug.replace(/-/g, ' ')}</td>
                    <td className="px-3 py-3 font-bold">{submitted}</td>
                    <td className="px-3 py-3 font-bold text-emerald-700">{pub}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${r.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleReporterStatus(r.id)}
                        className="rounded-lg border border-slate-300 px-3 py-1 text-[11px] font-bold hover:bg-slate-50"
                      >
                        {r.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
