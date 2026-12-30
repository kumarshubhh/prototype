import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ArticleDetailClient } from '@/components/news/ArticleDetailClient';
import { SEED_ARTICLES } from '@/lib/mock-data/articles';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const art = SEED_ARTICLES.find((a) => a.slug === slug);
  if (!art) return { title: 'Article' };
  return {
    title: art.seoTitle || art.headline,
    description: art.seoDescription || art.summary,
    openGraph: {
      title: art.headline,
      description: art.summary,
      type: 'article',
    },
  };
}

async function NewsSlugLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticleDetailClient slug={slug} />;
}

export default function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm text-slate-500">Loading article...</div>}>
      <NewsSlugLoader params={params} />
    </Suspense>
  );
}
