import { NextResponse } from 'next/server';
import { SEED_ARTICLES } from '@/lib/mock-data/articles';

export async function GET() {
  const published = SEED_ARTICLES.filter((a) => a.status === 'published');
  return NextResponse.json({
    source: 'demo-mock-seed',
    total: published.length,
    data: published,
  });
}
