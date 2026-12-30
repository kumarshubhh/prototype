import React, { Suspense } from 'react';
import { ArticleListClient } from '@/components/news/ArticleListClient';

async function StateLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const isUK = slug === 'uttarakhand';
  return (
    <ArticleListClient
      title={isUK ? 'Uttarakhand News (उत्तराखंड)' : 'Uttar Pradesh News (उत्तर प्रदेश)'}
      subtitle={
        isUK
          ? 'Complete state and Garhwal/Kumaon regional reporting across all 13 districts.'
          : 'Hyperlocal, political, business, and civic reporting across all 75 districts of Uttar Pradesh.'
      }
      stateFilter={isUK ? 'UK' : 'UP'}
      accent={isUK ? '#0D9488' : '#1746A2'}
    />
  );
}

export default function StatePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading state bureau...</div>}>
      <StateLoader params={params} />
    </Suspense>
  );
}
