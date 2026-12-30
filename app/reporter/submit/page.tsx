import { DashboardShell } from '@/components/layout/DashboardShell';
import { ArticleEditorClient } from '@/components/dashboard/ArticleEditorClient';

export default function ReporterSubmitPage() {
  return (
    <DashboardShell role="reporter" title="Submit News Story" breadcrumb="Submit News">
      <ArticleEditorClient mode="reporter" />
    </DashboardShell>
  );
}
