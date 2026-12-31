import React, { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { BroadcastEditorClient } from '@/components/live/BroadcastEditorClient';

async function EditBroadcastLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BroadcastEditorClient broadcastId={id} />;
}

export default function AdminEditBroadcastPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <DashboardShell role="admin" title="Edit Live Broadcast" breadcrumb="Edit Broadcast">
      <Suspense fallback={<div className="text-xs text-slate-500">Loading editor...</div>}>
        <EditBroadcastLoader params={params} />
      </Suspense>
    </DashboardShell>
  );
}
