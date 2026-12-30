import Link from 'next/link';
import { AD_PLACEMENT_META } from '@/constants';

export default function AdvertisePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#101828] to-[#1746A2] p-8 text-white">
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">Commercial Desk</p>
        <h1 className="mt-1 text-3xl font-black">Advertise With E NEWS 24 UK AND UP</h1>
        <p className="mt-2 text-sm text-blue-100 max-w-2xl">
          Reach high-intent regional readers across Uttar Pradesh and Uttarakhand with managed banner placements controlled directly from our Admin CMS.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(AD_PLACEMENT_META).map(([key, meta]) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#1746A2]">{key.replace(/_/g, ' ')}</span>
            <h2 className="mt-2 text-base font-black text-[#101828]">{meta.label}</h2>
            <p className="text-xs text-slate-500 mt-1">Recommended: {meta.dimensions}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-600">Admins can toggle, create, and update live ad banners right now inside the Advertisement Manager.</p>
        <Link href="/admin/ads" className="rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white shrink-0">
          Open Ad Manager
        </Link>
      </div>
    </div>
  );
}
