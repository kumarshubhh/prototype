import React, { Suspense } from 'react';
import { ArticleListClient } from '@/components/news/ArticleListClient';
import { SEED_DISTRICTS } from '@/lib/mock-data/districts';

async function DistrictLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dist = SEED_DISTRICTS.find((d) => d.slug === slug);
  return (
    <ArticleListClient
      title={dist ? `${dist.name} News (${dist.hindiName})` : `${slug.replace(/-/g, ' ')} News`}
      subtitle={
        dist
          ? `${dist.division} Division • ${dist.state === 'UP' ? 'Uttar Pradesh' : 'Uttarakhand'} District Bureau`
          : 'Hyperlocal district coverage from G NEWS 24 UK AND UP.'
      }
      stateFilter={dist?.state}
      districtSlug={slug}
      accent={dist?.state === 'UK' ? '#0D9488' : '#1746A2'}
    />
  );
}

export default function DistrictPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading district news...</div>}>
      <DistrictLoader params={params} />
    </Suspense>
  );
}
