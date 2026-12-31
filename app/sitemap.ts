import type { MetadataRoute } from 'next';
import { SEED_ARTICLES } from '@/lib/mock-data/articles';
import { SEED_CATEGORIES } from '@/lib/mock-data/categories';
import { SEED_DISTRICTS } from '@/lib/mock-data/districts';

const BASE = 'https://enews24ukandup.demo';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    '',
    '/live',
    '/live/schedule',
    '/live/archive',
    '/live/updates',
    '/districts',
    '/national',
    '/international',
    '/state/uttar-pradesh',
    '/state/uttarakhand',
    '/videos',
    '/gallery',
    '/bookmarks',
    '/mobile-app',
    '/about',
    '/contact',
    '/advertise',
    '/privacy',
  ].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: 'daily' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  const categories = SEED_CATEGORIES.map((c) => ({
    url: `${BASE}/category/${c.slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));

  const districts = SEED_DISTRICTS.map((d) => ({
    url: `${BASE}/district/${d.slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));

  const articles = SEED_ARTICLES.filter((a) => a.status === 'published').map((a) => ({
    url: `${BASE}/news/${a.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...categories, ...districts, ...articles];
}
