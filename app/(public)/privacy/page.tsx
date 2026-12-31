export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-black text-[#101828]">Privacy Policy & Prototype Notice</h1>
        <p>
          This application is a <strong>frontend-first client demonstration prototype</strong> built for G NEWS 24 UK AND UP.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs">
          <li>All authentication credentials are hardcoded demo accounts for interactive walkthroughs — not production security.</li>
          <li>Articles, bookmarks, comments, advertisements, and settings are stored locally in your browser&apos;s <code>localStorage</code>.</li>
          <li>Analytics, impressions, clicks, and push notifications are simulated datasets clearly labeled as demo data.</li>
          <li>No personal data is transmitted to any external server or paid third-party API.</li>
        </ul>
      </div>
    </div>
  );
}
