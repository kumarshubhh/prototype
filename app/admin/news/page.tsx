import React, { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { NewsManagerClient } from '@/components/dashboard/NewsManagerClient';

export default function AdminNewsPage() {
  return (
    <DashboardShell role="admin" title="News Management" breadcrumb="All Articles">
      <Suspense fallback={<div className="text-xs text-slate-500">Loading articles...</div>}>
        <NewsManagerClient />
      </Suspense>
    </DashboardShell>
  );
}
