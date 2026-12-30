import React, { Suspense } from 'react';
import { ArticleListClient } from '@/components/news/ArticleListClient';
import { SEED_CATEGORIES } from '@/lib/mock-data/categories';

async function CategoryLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = SEED_CATEGORIES.find((c) => c.slug === slug);
  return (
    <ArticleListClient
      title={cat ? `${cat.name} News (${cat.hindiName})` : `${slug.toUpperCase()} News`}
      subtitle={cat?.description ?? 'Latest verified updates and regional coverage.'}
      categorySlug={slug}
      accent={cat?.color ?? '#1746A2'}
    />
  );
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading category...</div>}>
      <CategoryLoader params={params} />
    </Suspense>
  );
}
