import { NextResponse } from 'next/server';
import { SEED_CATEGORIES } from '@/lib/mock-data/categories';

export async function GET() {
  return NextResponse.json({
    source: 'demo-mock-seed',
    total: SEED_CATEGORIES.length,
    data: SEED_CATEGORIES,
  });
}
