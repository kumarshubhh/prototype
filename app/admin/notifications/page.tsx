'use client';

import React, { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { formatRelativeTime } from '@/lib/utils/format';
import { IconBell, IconSend } from '@/components/common/Icons';

export default function AdminNotificationsPage() {
  const { db, markNotificationRead, markAllNotificationsRead, sendBroadcastNotification } = useAppStore();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    sendBroadcastNotification(title, message, 'reader');
    setTitle('');
    setMessage('');
  };

  return (
    <DashboardShell role="admin" title="Notifications & Push Broadcast" breadcrumb="Notifications">
      <div className="space-y-6">
        <form onSubmit={handleBroadcast} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-black text-[#101828]">Send Breaking Push Alert (Demo Simulation)</h2>
          <p className="text-[11px] text-slate-500">Simulates Firebase Cloud Messaging push alerts shown in the public header bell & mobile preview.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Alert Headline" className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <input required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Short notification body..." className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#E31B32] px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
            <IconSend size={13} /> Broadcast Alert
          </button>
        </form>

        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#101828]">All System Notifications</h3>
          <button onClick={() => markAllNotificationsRead('admin')} className="text-xs font-bold text-[#1746A2] hover:underline">
            Mark All Read
          </button>
        </div>

        <div className="space-y-2.5">
          {db.notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-left rounded-xl border p-4 flex items-start gap-3 transition-colors ${
                n.read ? 'bg-white border-slate-200' : 'bg-blue-50/60 border-blue-200'
              }`}
            >
              <IconBell size={16} className={n.read ? 'text-slate-400 mt-0.5' : 'text-[#E31B32] mt-0.5'} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#101828]">{n.title}</p>
                  <span className="text-[10px] font-bold uppercase text-slate-400">{n.targetRole}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
