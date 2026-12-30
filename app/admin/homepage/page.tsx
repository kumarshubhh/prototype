import { DashboardShell } from '@/components/layout/DashboardShell';
import { HomepageManagerClient } from '@/components/dashboard/HomepageManagerClient';

export default function AdminHomepagePage() {
  return (
    <DashboardShell role="admin" title="Homepage & Breaking Ticker" breadcrumb="Homepage">
      <HomepageManagerClient />
    </DashboardShell>
  );
}
