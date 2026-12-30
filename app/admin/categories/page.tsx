'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { IconPlus, IconTrash } from '@/components/common/Icons';

export default function AdminCategoriesPage() {
  const { db, upsertCategory, deleteCategory, upsertDistrict, deleteDistrict, toggleDistrictActive, toast } = useAppStore();
  const [tab, setTab] = useState<'categories' | 'districts'>('categories');
  const [catName, setCatName] = useState('');
  const [catHindi, setCatHindi] = useState('');
  const [catColor, setCatColor] = useState('#1746A2');

  const [distName, setDistName] = useState('');
  const [distHindi, setDistHindi] = useState('');
  const [distState, setDistState] = useState<'UP' | 'UK'>('UP');
  const [distDivision, setDistDivision] = useState('');
  const [distSearch, setDistSearch] = useState('');

  const addCat = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertCategory({
      name: catName,
      hindiName: catHindi || catName,
      slug: catName,
      description: `${catName} regional news coverage.`,
      color: catColor,
      order: db.categories.length + 1,
      active: true,
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setCatName('');
      setCatHindi('');
    }
  };

  const addDist = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertDistrict({
      name: distName,
      hindiName: distHindi || distName,
      slug: distName,
      state: distState,
      division: distDivision || (distState === 'UK' ? 'Garhwal' : 'Lucknow'),
      active: true,
    });
    if (!res.ok) toast(res.error ?? 'Error', 'error');
    else {
      setDistName('');
      setDistHindi('');
      setDistDivision('');
    }
  };

  const shownDistricts = db.districts.filter(
    (d) =>
      !distSearch.trim() ||
      d.name.toLowerCase().includes(distSearch.toLowerCase()) ||
      d.hindiName.includes(distSearch)
  );

  return (
    <DashboardShell role="admin" title="Categories & Districts" breadcrumb="Taxonomy">
      <div className="space-y-6">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('categories')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'categories' ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-700'}`}
          >
            Categories ({db.categories.length})
          </button>
          <button
            onClick={() => setTab('districts')}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'districts' ? 'bg-[#1746A2] text-white' : 'bg-white border border-slate-200 text-slate-700'}`}
          >
            States & Districts ({db.districts.length})
          </button>
        </div>

        {tab === 'categories' ? (
          <div className="space-y-5">
            <form onSubmit={addCat} className="grid sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              <input value={catHindi} onChange={(e) => setCatHindi(e.target.value)} placeholder="Hindi Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              <input type="color" value={catColor} onChange={(e) => setCatColor(e.target.value)} className="h-9 w-full rounded-lg border border-slate-300 p-1" />
              <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1746A2] text-xs font-bold text-white px-4 py-2">
                <IconPlus size={14} /> Add Category
              </button>
            </form>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {db.categories.map((c) => {
                const count = db.articles.filter((a) => a.categorySlug === c.slug).length;
                return (
                  <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#101828] truncate">{c.name}</p>
                        <p className="text-[11px] text-slate-500">{c.hindiName} • {count} articles</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const res = deleteCategory(c.id);
                        if (!res.ok) toast(res.error ?? 'Cannot delete', 'error');
                      }}
                      className="rounded-lg p-1.5 text-[#E31B32] hover:bg-red-50"
                      title={count > 0 ? 'Assigned articles prevent deletion' : 'Delete'}
                    >
                      <IconTrash size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <form onSubmit={addDist} className="grid sm:grid-cols-5 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <input required value={distName} onChange={(e) => setDistName(e.target.value)} placeholder="District Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              <input value={distHindi} onChange={(e) => setDistHindi(e.target.value)} placeholder="Hindi Name" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              <select value={distState} onChange={(e) => setDistState(e.target.value as 'UP' | 'UK')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
                <option value="UP">Uttar Pradesh</option>
                <option value="UK">Uttarakhand</option>
              </select>
              <input value={distDivision} onChange={(e) => setDistDivision(e.target.value)} placeholder="Division" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              <button type="submit" className="rounded-lg bg-[#1746A2] text-xs font-bold text-white px-4 py-2">
                + Add District
              </button>
            </form>
            <input
              type="search"
              value={distSearch}
              onChange={(e) => setDistSearch(e.target.value)}
              placeholder="Search among all 88 districts..."
              className="w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {shownDistricts.map((d) => {
                const count = db.articles.filter((a) => a.districtSlug === d.slug).length;
                return (
                  <div key={d.id} className={`rounded-xl border p-3 bg-white flex items-center justify-between gap-2 ${d.active ? 'border-slate-200' : 'opacity-60 border-dashed border-slate-300'}`}>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#101828] truncate">{d.name} <span className="text-[10px] text-[#1746A2]">({d.state})</span></p>
                      <p className="text-[10px] text-slate-500">{d.hindiName} • {count} stories</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => toggleDistrictActive(d.id)}
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${d.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                      >
                        {d.active ? 'On' : 'Off'}
                      </button>
                      <button
                        onClick={() => {
                          const res = deleteDistrict(d.id);
                          if (!res.ok) toast(res.error ?? 'Cannot delete', 'error');
                        }}
                        className="p-1 text-[#E31B32] hover:bg-red-50 rounded"
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
