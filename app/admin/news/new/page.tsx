import { DashboardShell } from '@/components/layout/DashboardShell';
import { ArticleEditorClient } from '@/components/dashboard/ArticleEditorClient';

export default function AdminNewArticlePage() {
  return (
    <DashboardShell role="admin" title="Add New Article" breadcrumb="Create Article">
      <ArticleEditorClient mode="admin" />
    </DashboardShell>
  );
}
