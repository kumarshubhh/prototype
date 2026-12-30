import React, { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { ArticleEditorClient } from '@/components/dashboard/ArticleEditorClient';

async function EditLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArticleEditorClient mode="admin" articleId={id} />;
}

export default function AdminEditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <DashboardShell role="admin" title="Edit & Review Article" breadcrumb="Review">
      <Suspense fallback={<div className="text-xs text-slate-500">Loading editor...</div>}>
        <EditLoader params={params} />
      </Suspense>
    </DashboardShell>
  );
}
