export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="rounded-2xl bg-[#101828] p-8 text-white">
        <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">About Us</p>
        <h1 className="mt-1 text-3xl font-black">E NEWS 24 UK AND UP</h1>
        <p className="mt-3 text-sm text-slate-300 leading-relaxed">
          A modern regional and national digital news ecosystem dedicated to fast, factual, and accountable journalism across all 75 districts of Uttar Pradesh and 13 districts of Uttarakhand.
        </p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { k: '75', l: 'Uttar Pradesh Districts' },
          { k: '13', l: 'Uttarakhand Districts' },
          { k: '24×7', l: 'Editorial Workflow' },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-xs">
            <p className="text-3xl font-black text-[#1746A2]">{s.k}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{s.l}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 leading-relaxed space-y-3">
        <h2 className="text-lg font-black text-[#101828]">Editorial Verification Standard</h2>
        <p>Every district report filed through the E NEWS 24 Reporter Panel undergoes mandatory editorial review by our central desk before publication on the public portal and mobile app.</p>
        <p className="text-xs text-slate-500">Prepared as an interactive frontend-first prototype aligned with Proposal Reference SD/2026/EN24-101.</p>
      </div>
    </div>
  );
}
