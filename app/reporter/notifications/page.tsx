'use client';

import React from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { formatRelativeTime } from '@/lib/utils/format';
import { IconBell } from '@/components/common/Icons';

export default function ReporterNotificationsPage() {
  const { db, currentUser, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const repId = currentUser?.reporterId ?? 'rep-1';

  const notifs = db.notifications.filter(
    (n) =>
      n.targetRole === 'all' ||
      (n.targetRole === 'reporter' && (!n.targetUserId || n.targetUserId === repId))
  );

  return (
    <DashboardShell role="reporter" title="Editorial Notifications" breadcrumb="Notifications">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">Updates on approvals, rejections, and live publications.</p>
          <button onClick={() => markAllNotificationsRead('reporter')} className="text-xs font-bold text-[#1746A2] hover:underline">
            Mark All Read
          </button>
        </div>
        {notifs.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">No notifications yet.</p>
        ) : (
          notifs.map((n) => (
            <button
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-left rounded-xl border p-4 flex items-start gap-3 ${
                n.read ? 'bg-white border-slate-200' : 'bg-blue-50/70 border-blue-200'
              }`}
            >
              <IconBell size={16} className={n.type === 'rejection' ? 'text-[#E31B32] mt-0.5' : 'text-[#1746A2] mt-0.5'} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-[#101828]">{n.title}</p>
                <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </DashboardShell>
  );
}
