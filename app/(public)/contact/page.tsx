'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/components/providers/AppStoreProvider';

export default function ContactPage() {
  const { db, toast } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast('Message received by editorial desk (demo)', 'success');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 grid md:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-[#1746A2] p-7 text-white space-y-4">
        <h1 className="text-2xl font-black">Contact Editorial Desk</h1>
        <p className="text-xs text-blue-100 leading-relaxed">
          Reach out for news tips, district bureau partnerships, corrections, or commercial inquiries.
        </p>
        <div className="space-y-2 text-xs pt-2">
          <p><strong>Email:</strong> {db.seo.contactEmail}</p>
          <p><strong>Phone:</strong> {db.seo.contactPhone}</p>
          <p><strong>Bureau HQ:</strong> {db.seo.address}</p>
        </div>
      </div>
      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
        <h2 className="text-base font-black text-[#101828]">Send a Message</h2>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
        <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your message or news tip..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
        <button type="submit" className="w-full rounded-lg bg-[#E31B32] py-2.5 text-xs font-bold text-white hover:bg-red-700">
          Submit Inquiry
        </button>
        {sent && <p className="text-xs font-semibold text-emerald-700">Thank you! Recorded in demo mode.</p>}
      </form>
    </div>
  );
}
