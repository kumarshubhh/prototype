import { DB_VERSION } from '@/constants';
import type { AppDatabase } from '@/types';
import { SEED_ARTICLES } from './articles';
import { SEED_CATEGORIES } from './categories';
import { SEED_DISTRICTS } from './districts';
import {
  SEED_ACTIVITIES,
  SEED_ADS,
  SEED_COMMENTS,
  SEED_GALLERY,
  SEED_HOMEPAGE,
  SEED_MEDIA,
  SEED_NOTIFICATIONS,
  SEED_SEO,
  SEED_VIDEOS,
} from './extras';
import { SEED_BROADCASTS, SEED_LIVE_UPDATES } from './live';
import { SEED_REPORTERS } from './reporters';
import { SEED_USERS } from './users';

export function createSeedDatabase(): AppDatabase {
  return structuredClone({
    version: DB_VERSION,
    articles: SEED_ARTICLES,
    categories: SEED_CATEGORIES,
    districts: SEED_DISTRICTS,
    reporters: SEED_REPORTERS,
    users: SEED_USERS,
    ads: SEED_ADS,
    videos: SEED_VIDEOS,
    gallery: SEED_GALLERY,
    media: SEED_MEDIA,
    comments: SEED_COMMENTS,
    notifications: SEED_NOTIFICATIONS,
    homepage: SEED_HOMEPAGE,
    seo: SEED_SEO,
    activities: SEED_ACTIVITIES,
    newsletterEmails: ['editor.alert@example.com', 'lucknow.reader@example.com'],
    broadcasts: SEED_BROADCASTS,
    liveUpdates: SEED_LIVE_UPDATES,
  });
}
