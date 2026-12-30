import React, { Suspense } from 'react';
import { ArticleListClient } from '@/components/news/ArticleListClient';

async function SearchLoader({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  return (
    <ArticleListClient
      title={sp.q ? `Search Results for "${sp.q}"` : 'Explore All News'}
      subtitle="Search across breaking stories, 88 districts, categories, reporters, and tags."
      initialQuery={sp.q ?? ''}
    />
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Searching...</div>}>
      <SearchLoader searchParams={searchParams} />
    </Suspense>
  );
}
