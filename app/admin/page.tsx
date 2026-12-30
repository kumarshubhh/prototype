import { DashboardShell } from '@/components/layout/DashboardShell';
import { AdminOverviewClient } from '@/components/dashboard/AdminOverviewClient';

export default function AdminDashboardPage() {
  return (
    <DashboardShell role="admin" title="Admin Dashboard" breadcrumb="Overview">
      <AdminOverviewClient />
    </DashboardShell>
  );
}
