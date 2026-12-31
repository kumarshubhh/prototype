import { DashboardShell } from '@/components/layout/DashboardShell';
import { BroadcastEditorClient } from '@/components/live/BroadcastEditorClient';

export default function AdminNewBroadcastPage() {
  return (
    <DashboardShell role="admin" title="Create Live Broadcast" breadcrumb="New Broadcast">
      <BroadcastEditorClient />
    </DashboardShell>
  );
}
