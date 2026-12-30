import React, { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { ArticleEditorClient } from '@/components/dashboard/ArticleEditorClient';

async function RepEditLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArticleEditorClient mode="reporter" articleId={id} />;
}

export default function ReporterEditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <DashboardShell role="reporter" title="Edit & Resubmit Story" breadcrumb="Edit">
      <Suspense fallback={<div className="text-xs text-slate-500">Loading editor...</div>}>
        <RepEditLoader params={params} />
      </Suspense>
    </DashboardShell>
  );
}
