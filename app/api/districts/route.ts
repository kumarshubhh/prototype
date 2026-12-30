import { NextResponse } from 'next/server';
import { SEED_DISTRICTS } from '@/lib/mock-data/districts';

export async function GET() {
  return NextResponse.json({
    source: 'demo-mock-seed',
    counts: {
      total: SEED_DISTRICTS.length,
      UP: SEED_DISTRICTS.filter((d) => d.state === 'UP').length,
      UK: SEED_DISTRICTS.filter((d) => d.state === 'UK').length,
    },
    data: SEED_DISTRICTS,
  });
}
