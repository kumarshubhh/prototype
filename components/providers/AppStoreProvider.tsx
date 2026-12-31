'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { FontSizeKey } from '@/constants';
import { createSeedDatabase } from '@/lib/mock-data';
import {
  clearDatabase,
  loadAuthUser,
  loadBookmarks,
  loadDatabase,
  loadFontSize,
  saveAuthUser,
  saveBookmarks,
  saveDatabase,
  saveFontSize,
} from '@/lib/storage/local-store';
import { estimateReadTime, generateId, slugify } from '@/lib/utils/format';
import type {
  ActivityLog,
  Advertisement,
  AppDatabase,
  Article,
  ArticleStatus,
  Category,
  CommentItem,
  District,
  GalleryItem,
  HomepageConfig,
  LiveBroadcast,
  LiveUpdate,
  MediaAsset,
  NotificationItem,
  Reporter,
  SeoConfig,
  User,
  VideoItem,
} from '@/types';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: 'success' | 'error' | 'info' | 'warning';
}

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface AppStoreValue {
  db: AppDatabase;
  hydrated: boolean;
  currentUser: User | null;
  bookmarks: string[];
  fontSize: FontSizeKey;
  toasts: ToastItem[];
  toast: (title: string, tone?: ToastItem['tone'], message?: string) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (email: string, password: string) => ActionResult<User>;
  logout: () => void;

  // Reader prefs
  toggleBookmark: (articleId: string) => void;
  isBookmarked: (articleId: string) => boolean;
  clearBookmarks: () => void;
  setFontSize: (size: FontSizeKey) => void;
  subscribeNewsletter: (email: string) => ActionResult;

  // Article CRUD + workflow
  createArticle: (
    input: Partial<Article> & Pick<Article, 'headline' | 'summary' | 'content' | 'categorySlug' | 'state'>
  ) => ActionResult<Article>;
  updateArticle: (id: string, patch: Partial<Article>) => ActionResult<Article>;
  deleteArticle: (id: string) => ActionResult;
  transitionArticleStatus: (
    id: string,
    nextStatus: ArticleStatus,
    options?: { rejectionReason?: string; scheduledFor?: string; adminNotes?: string }
  ) => ActionResult<Article>;
  incrementArticleViews: (id: string) => void;
  incrementArticleShares: (id: string) => void;

  // Categories & Districts
  upsertCategory: (cat: Omit<Category, 'id'> & { id?: string }) => ActionResult<Category>;
  deleteCategory: (id: string) => ActionResult;
  upsertDistrict: (dist: Omit<District, 'id'> & { id?: string }) => ActionResult<District>;
  deleteDistrict: (id: string) => ActionResult;
  toggleDistrictActive: (id: string) => void;

  // Reporters
  upsertReporter: (rep: Omit<Reporter, 'id' | 'joinedAt'> & { id?: string }) => ActionResult<Reporter>;
  toggleReporterStatus: (id: string) => void;

  // Ads
  upsertAd: (ad: Omit<Advertisement, 'id' | 'impressions' | 'clicks'> & { id?: string }) => ActionResult<Advertisement>;
  deleteAd: (id: string) => void;
  toggleAdActive: (id: string) => void;

  // Videos, Gallery, Media
  upsertVideo: (video: Omit<VideoItem, 'id' | 'views' | 'publishedAt'> & { id?: string }) => ActionResult<VideoItem>;
  deleteVideo: (id: string) => void;
  upsertGalleryItem: (item: Omit<GalleryItem, 'id' | 'publishedAt'> & { id?: string }) => ActionResult<GalleryItem>;
  deleteGalleryItem: (id: string) => void;
  addMediaAsset: (asset: Omit<MediaAsset, 'id' | 'uploadedAt'>) => ActionResult<MediaAsset>;
  deleteMediaAsset: (id: string) => void;

  // Comments
  addComment: (articleId: string, authorName: string, authorEmail: string, content: string) => ActionResult;
  updateCommentStatus: (id: string, status: CommentItem['status']) => void;
  deleteComment: (id: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role?: NotificationItem['targetRole']) => void;
  sendBroadcastNotification: (title: string, message: string, targetRole?: NotificationItem['targetRole']) => void;

  // Homepage & SEO
  updateHomepageConfig: (patch: Partial<HomepageConfig>) => void;
  updateSeoConfig: (patch: Partial<SeoConfig>) => void;

  // Live Broadcasting & Updates
  upsertBroadcast: (
    b: Omit<LiveBroadcast, 'id' | 'createdAt' | 'updatedAt' | 'demoViewerCount'> & {
      id?: string;
      demoViewerCount?: number;
    }
  ) => ActionResult<LiveBroadcast>;
  deleteBroadcast: (id: string) => void;
  startBroadcastLive: (id: string) => ActionResult<LiveBroadcast>;
  endBroadcastLive: (id: string) => ActionResult<LiveBroadcast>;
  cancelBroadcast: (id: string) => void;
  upsertLiveUpdate: (
    u: Omit<LiveUpdate, 'id' | 'createdAt'> & { id?: string }
  ) => ActionResult<LiveUpdate>;
  deleteLiveUpdate: (id: string) => void;

  // Demo Controls
  resetDemoData: () => void;
  restoreSampleArticles: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

function makeActivity(actor: string, role: ActivityLog['role'], action: string, detail: string): ActivityLog {
  return {
    id: generateId('act'),
    actor,
    role,
    action,
    detail,
    timestamp: new Date().toISOString(),
  };
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AppDatabase>(() => createSeedDatabase());
  const [hydrated, setHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [fontSize, setFontSizeState] = useState<FontSizeKey>('md');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    setDb(loadDatabase());
    setCurrentUser(loadAuthUser());
    setBookmarks(loadBookmarks());
    setFontSizeState(loadFontSize());
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'enews24_demo_db_v1') {
        setDb(loadDatabase());
      } else if (e.key === 'enews24_demo_bookmarks_v1') {
        setBookmarks(loadBookmarks());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toast = useCallback((title: string, tone: ToastItem['tone'] = 'info', message?: string) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const commitDb = useCallback((updater: (prev: AppDatabase) => AppDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDatabase(next);
      return next;
    });
  }, []);

  // Auth
  const login = useCallback(
    (email: string, password: string): ActionResult<User> => {
      const cleanEmail = email.trim().toLowerCase();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );
      if (!user) {
        return { ok: false, error: 'Invalid email or password. Use one of the demo accounts below.' };
      }
      if (user.status !== 'active') {
        return { ok: false, error: 'This demo account is currently deactivated.' };
      }
      setCurrentUser(user);
      saveAuthUser(user);
      toast(`Welcome back, ${user.name}`, 'success', `Signed in as ${user.role.toUpperCase()}`);
      return { ok: true, data: user };
    },
    [db.users, toast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    saveAuthUser(null);
    toast('Signed out successfully', 'info');
  }, [toast]);

  // Reader prefs
  const toggleBookmark = useCallback(
    (articleId: string) => {
      setBookmarks((prev) => {
        const exists = prev.includes(articleId);
        const next = exists ? prev.filter((id) => id !== articleId) : [articleId, ...prev];
        saveBookmarks(next);
        toast(exists ? 'Removed from bookmarks' : 'Saved to bookmarks', 'info');
        return next;
      });
    },
    [toast]
  );

  const isBookmarked = useCallback((articleId: string) => bookmarks.includes(articleId), [bookmarks]);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
    saveBookmarks([]);
    toast('All demo bookmarks cleared', 'success');
  }, [toast]);

  const setFontSize = useCallback((size: FontSizeKey) => {
    setFontSizeState(size);
    saveFontSize(size);
  }, []);

  const subscribeNewsletter = useCallback(
    (email: string): ActionResult => {
      const clean = email.trim().toLowerCase();
      if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (db.newsletterEmails.includes(clean)) {
        return { ok: false, error: 'This email is already subscribed to G NEWS 24 alerts.' };
      }
      commitDb((prev) => ({
        ...prev,
        newsletterEmails: [clean, ...prev.newsletterEmails],
      }));
      toast('Subscribed to daily briefing!', 'success', clean);
      return { ok: true };
    },
    [db.newsletterEmails, commitDb, toast]
  );

  // Articles
  const createArticle = useCallback(
    (
      input: Partial<Article> & Pick<Article, 'headline' | 'summary' | 'content' | 'categorySlug' | 'state'>
    ): ActionResult<Article> => {
      if (!input.headline.trim()) return { ok: false, error: 'Headline is required.' };
      if (!input.content.trim()) return { ok: false, error: 'Article content is required.' };

      const now = new Date().toISOString();
      const baseSlug = input.slug?.trim() ? slugify(input.slug) : slugify(input.headline);
      const uniqueSlug = db.articles.some((a) => a.slug === baseSlug)
        ? `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`
        : baseSlug || generateId('news');

      const role = currentUser?.role ?? 'reporter';
      // Enforce editorial workflow: reporter cannot directly publish
      let status: ArticleStatus = input.status ?? 'draft';
      if (role === 'reporter' && (status === 'published' || status === 'approved' || status === 'scheduled')) {
        status = 'pending';
      }

      const newArticle: Article = {
        id: generateId('art'),
        slug: uniqueSlug,
        headline: input.headline.trim(),
        subheadline: input.subheadline?.trim() ?? '',
        summary: input.summary.trim() || input.content.trim().slice(0, 150),
        content: input.content.trim(),
        categorySlug: input.categorySlug,
        state: input.state,
        districtSlug: input.state === 'UP' || input.state === 'UK' ? input.districtSlug : undefined,
        reporterId: input.reporterId ?? currentUser?.reporterId ?? 'rep-1',
        reporterName: input.reporterName ?? currentUser?.name ?? 'Ankit Verma',
        featuredImage: input.featuredImage || '/images/art-studio.svg',
        galleryImages: input.galleryImages?.length ? input.galleryImages : [input.featuredImage || '/images/art-studio.svg'],
        altText: input.altText?.trim() || input.headline.trim(),
        videoUrl: input.videoUrl?.trim() || undefined,
        tags: input.tags?.length ? input.tags : [input.categorySlug],
        language: input.language ?? 'en',
        status,
        isBreaking: role === 'admin' ? Boolean(input.isBreaking) : false,
        isFeatured: role === 'admin' ? Boolean(input.isFeatured) : false,
        isTrending: role === 'admin' ? Boolean(input.isTrending) : false,
        views: 0,
        shares: 0,
        readTimeMinutes: estimateReadTime(input.content),
        seoTitle: input.seoTitle?.trim() || `${input.headline.trim()} | G NEWS 24 UK AND UP`,
        seoDescription: input.seoDescription?.trim() || input.summary.trim(),
        scheduledFor: status === 'scheduled' ? input.scheduledFor : undefined,
        publishedAt: status === 'published' ? now : undefined,
        createdAt: now,
        updatedAt: now,
      };

      commitDb((prev) => {
        const nextNotifs = [...prev.notifications];
        if (status === 'pending') {
          nextNotifs.unshift({
            id: generateId('not'),
            title: 'New Article Submitted',
            message: `${newArticle.reporterName} submitted "${newArticle.headline}" for editorial approval.`,
            type: 'submission',
            targetRole: 'admin',
            articleId: newArticle.id,
            read: false,
            createdAt: now,
          });
        } else if (status === 'published' && newArticle.isBreaking) {
          nextNotifs.unshift({
            id: generateId('not'),
            title: `BREAKING: ${newArticle.headline}`,
            message: newArticle.summary,
            type: 'breaking',
            targetRole: 'reader',
            articleId: newArticle.id,
            read: false,
            createdAt: now,
          });
        }

        const nextHomepage = { ...prev.homepage };
        if (status === 'published' && newArticle.isBreaking) {
          nextHomepage.breakingHeadlines = [
            newArticle.headline,
            ...prev.homepage.breakingHeadlines.filter((h) => h !== newArticle.headline),
          ].slice(0, 8);
        }

        return {
          ...prev,
          articles: [newArticle, ...prev.articles],
          notifications: nextNotifs,
          homepage: nextHomepage,
          activities: [
            makeActivity(
              currentUser?.name ?? newArticle.reporterName,
              role,
              status === 'pending' ? 'Submitted for Approval' : status === 'published' ? 'Published Article' : 'Saved Draft',
              newArticle.headline
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });

      toast(
        status === 'pending'
          ? 'Article submitted for admin approval'
          : status === 'published'
          ? 'Article published live'
          : status === 'scheduled'
          ? 'Article scheduled'
          : 'Draft saved',
        'success'
      );
      return { ok: true, data: newArticle };
    },
    [db.articles, currentUser, commitDb, toast]
  );

  const updateArticle = useCallback(
    (id: string, patch: Partial<Article>): ActionResult<Article> => {
      const existing = db.articles.find((a) => a.id === id);
      if (!existing) return { ok: false, error: 'Article not found.' };
      if (currentUser?.role === 'reporter' && existing.status === 'published') {
        return { ok: false, error: 'Reporters cannot edit published articles directly.' };
      }

      const now = new Date().toISOString();
      const updated: Article = {
        ...existing,
        ...patch,
        id: existing.id,
        slug: patch.slug ? slugify(patch.slug) : existing.slug,
        readTimeMinutes: patch.content ? estimateReadTime(patch.content) : existing.readTimeMinutes,
        updatedAt: now,
        publishedAt:
          patch.status === 'published' && !existing.publishedAt ? now : existing.publishedAt,
      };

      commitDb((prev) => {
        const nextHomepage = { ...prev.homepage };
        if (updated.status === 'published' && updated.isBreaking) {
          nextHomepage.breakingHeadlines = [
            updated.headline,
            ...prev.homepage.breakingHeadlines.filter((h) => h !== updated.headline),
          ].slice(0, 8);
        }
        return {
          ...prev,
          articles: prev.articles.map((a) => (a.id === id ? updated : a)),
          homepage: nextHomepage,
          activities: [
            makeActivity(currentUser?.name ?? 'Editor', currentUser?.role ?? 'admin', 'Updated Article', updated.headline),
            ...prev.activities.slice(0, 29),
          ],
        };
      });

      toast('Article updated', 'success');
      return { ok: true, data: updated };
    },
    [db.articles, currentUser, commitDb, toast]
  );

  const deleteArticle = useCallback(
    (id: string): ActionResult => {
      const target = db.articles.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Article not found.' };
      commitDb((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== id),
        homepage: {
          ...prev.homepage,
          heroArticleId:
            prev.homepage.heroArticleId === id
              ? prev.articles.find((a) => a.id !== id && a.status === 'published')?.id ?? ''
              : prev.homepage.heroArticleId,
          featuredArticleIds: prev.homepage.featuredArticleIds.filter((fid) => fid !== id),
          trendingArticleIds: prev.homepage.trendingArticleIds.filter((tid) => tid !== id),
        },
        activities: [
          makeActivity(currentUser?.name ?? 'Admin', currentUser?.role ?? 'admin', 'Deleted Article', target.headline),
          ...prev.activities.slice(0, 29),
        ],
      }));
      toast('Article deleted', 'info', target.headline);
      return { ok: true };
    },
    [db.articles, currentUser, commitDb, toast]
  );

  const transitionArticleStatus = useCallback(
    (
      id: string,
      nextStatus: ArticleStatus,
      options?: { rejectionReason?: string; scheduledFor?: string; adminNotes?: string }
    ): ActionResult<Article> => {
      const existing = db.articles.find((a) => a.id === id);
      if (!existing) return { ok: false, error: 'Article not found.' };

      if (nextStatus === 'rejected' && !options?.rejectionReason?.trim()) {
        return { ok: false, error: 'Please provide a rejection reason for the reporter.' };
      }
      if (
        currentUser?.role === 'reporter' &&
        (nextStatus === 'approved' || nextStatus === 'published' || nextStatus === 'rejected' || nextStatus === 'scheduled')
      ) {
        return { ok: false, error: 'Only admins can approve, reject, or publish articles.' };
      }

      const now = new Date().toISOString();
      const updated: Article = {
        ...existing,
        status: nextStatus,
        rejectionReason: nextStatus === 'rejected' ? options?.rejectionReason?.trim() : nextStatus === 'pending' ? undefined : existing.rejectionReason,
        adminNotes: options?.adminNotes ?? existing.adminNotes,
        scheduledFor: nextStatus === 'scheduled' ? options?.scheduledFor ?? existing.scheduledFor : undefined,
        publishedAt: nextStatus === 'published' ? now : existing.publishedAt,
        updatedAt: now,
      };

      commitDb((prev) => {
        const nextNotifs = [...prev.notifications];
        if (nextStatus === 'pending') {
          nextNotifs.unshift({
            id: generateId('not'),
            title: 'Article Resubmitted for Review',
            message: `${existing.reporterName} submitted "${existing.headline}" for approval.`,
            type: 'submission',
            targetRole: 'admin',
            articleId: existing.id,
            read: false,
            createdAt: now,
          });
        } else if (nextStatus === 'approved') {
          nextNotifs.unshift({
            id: generateId('not'),
            title: 'Article Approved',
            message: `Your report "${existing.headline}" was approved by the editorial desk.`,
            type: 'approval',
            targetRole: 'reporter',
            targetUserId: existing.reporterId,
            articleId: existing.id,
            read: false,
            createdAt: now,
          });
        } else if (nextStatus === 'rejected') {
          nextNotifs.unshift({
            id: generateId('not'),
            title: 'Article Rejected — Action Needed',
            message: `"${existing.headline}" was returned. Reason: ${updated.rejectionReason}`,
            type: 'rejection',
            targetRole: 'reporter',
            targetUserId: existing.reporterId,
            articleId: existing.id,
            read: false,
            createdAt: now,
          });
        } else if (nextStatus === 'published') {
          nextNotifs.unshift({
            id: generateId('not'),
            title: 'Article Published Live',
            message: `"${existing.headline}" is now live on the public portal.`,
            type: 'publish',
            targetRole: 'reporter',
            targetUserId: existing.reporterId,
            articleId: existing.id,
            read: false,
            createdAt: now,
          });
        }

        return {
          ...prev,
          articles: prev.articles.map((a) => (a.id === id ? updated : a)),
          notifications: nextNotifs,
          activities: [
            makeActivity(
              currentUser?.name ?? 'Admin',
              currentUser?.role ?? 'admin',
              `Status → ${nextStatus.toUpperCase()}`,
              existing.headline
            ),
            ...prev.activities.slice(0, 29),
          ],
        };
      });

      const tone = nextStatus === 'rejected' ? 'warning' : 'success';
      toast(`Article marked as ${nextStatus}`, tone);
      return { ok: true, data: updated };
    },
    [db.articles, currentUser, commitDb, toast]
  );

  const incrementArticleViews = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === id ? { ...a, views: a.views + 1 } : a)),
      }));
    },
    [commitDb]
  );

  const incrementArticleShares = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => (a.id === id ? { ...a, shares: a.shares + 1 } : a)),
      }));
    },
    [commitDb]
  );

  // Categories
  const upsertCategory = useCallback(
    (input: Omit<Category, 'id'> & { id?: string }): ActionResult<Category> => {
      if (!input.name.trim()) return { ok: false, error: 'Category name is required.' };
      const slug = slugify(input.slug || input.name);
      if (input.id) {
        const updated: Category = { ...input, id: input.id, slug };
        commitDb((prev) => ({
          ...prev,
          categories: prev.categories.map((c) => (c.id === input.id ? updated : c)),
        }));
        toast('Category updated', 'success');
        return { ok: true, data: updated };
      }
      if (db.categories.some((c) => c.slug === slug)) {
        return { ok: false, error: 'A category with that slug already exists.' };
      }
      const created: Category = { ...input, id: generateId('cat'), slug };
      commitDb((prev) => ({ ...prev, categories: [...prev.categories, created] }));
      toast('Category created', 'success');
      return { ok: true, data: created };
    },
    [db.categories, commitDb, toast]
  );

  const deleteCategory = useCallback(
    (id: string): ActionResult => {
      const cat = db.categories.find((c) => c.id === id);
      if (!cat) return { ok: false, error: 'Category not found.' };
      const assigned = db.articles.filter((a) => a.categorySlug === cat.slug).length;
      if (assigned > 0) {
        return {
          ok: false,
          error: `Cannot delete "${cat.name}" because ${assigned} article(s) are assigned to it.`,
        };
      }
      commitDb((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
      toast('Category deleted', 'info');
      return { ok: true };
    },
    [db.categories, db.articles, commitDb, toast]
  );

  // Districts
  const upsertDistrict = useCallback(
    (input: Omit<District, 'id'> & { id?: string }): ActionResult<District> => {
      if (!input.name.trim()) return { ok: false, error: 'District name is required.' };
      const slug = slugify(input.slug || input.name);
      if (input.id) {
        const updated: District = { ...input, id: input.id, slug };
        commitDb((prev) => ({
          ...prev,
          districts: prev.districts.map((d) => (d.id === input.id ? updated : d)),
        }));
        toast('District updated', 'success');
        return { ok: true, data: updated };
      }
      if (db.districts.some((d) => d.slug === slug)) {
        return { ok: false, error: 'A district with that slug already exists.' };
      }
      const created: District = { ...input, id: generateId('dist'), slug };
      commitDb((prev) => ({ ...prev, districts: [...prev.districts, created] }));
      toast('District added', 'success');
      return { ok: true, data: created };
    },
    [db.districts, commitDb, toast]
  );

  const deleteDistrict = useCallback(
    (id: string): ActionResult => {
      const dist = db.districts.find((d) => d.id === id);
      if (!dist) return { ok: false, error: 'District not found.' };
      const assigned = db.articles.filter((a) => a.districtSlug === dist.slug).length;
      if (assigned > 0) {
        return {
          ok: false,
          error: `Cannot delete "${dist.name}" because ${assigned} article(s) are assigned to it.`,
        };
      }
      commitDb((prev) => ({ ...prev, districts: prev.districts.filter((d) => d.id !== id) }));
      toast('District deleted', 'info');
      return { ok: true };
    },
    [db.districts, db.articles, commitDb, toast]
  );

  const toggleDistrictActive = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        districts: prev.districts.map((d) => (d.id === id ? { ...d, active: !d.active } : d)),
      }));
    },
    [commitDb]
  );

  // Reporters
  const upsertReporter = useCallback(
    (input: Omit<Reporter, 'id' | 'joinedAt'> & { id?: string }): ActionResult<Reporter> => {
      if (!input.name.trim() || !input.email.trim()) {
        return { ok: false, error: 'Name and email are required.' };
      }
      if (input.id) {
        const existing = db.reporters.find((r) => r.id === input.id);
        if (!existing) return { ok: false, error: 'Reporter not found.' };
        const updated: Reporter = { ...existing, ...input, id: existing.id };
        commitDb((prev) => ({
          ...prev,
          reporters: prev.reporters.map((r) => (r.id === input.id ? updated : r)),
        }));
        toast('Reporter updated', 'success');
        return { ok: true, data: updated };
      }
      const created: Reporter = {
        ...input,
        id: generateId('rep'),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      commitDb((prev) => ({
        ...prev,
        reporters: [created, ...prev.reporters],
        notifications: [
          {
            id: generateId('not'),
            title: 'New Reporter Added',
            message: `${created.name} (${created.reporterCode}) joined the ${created.state} desk.`,
            type: 'reporter',
            targetRole: 'admin',
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      toast('Reporter added', 'success');
      return { ok: true, data: created };
    },
    [db.reporters, commitDb, toast]
  );

  const toggleReporterStatus = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        reporters: prev.reporters.map((r) =>
          r.id === id ? { ...r, status: r.status === 'active' ? 'inactive' : 'active' } : r
        ),
      }));
      toast('Reporter status updated', 'info');
    },
    [commitDb, toast]
  );

  // Ads
  const upsertAd = useCallback(
    (input: Omit<Advertisement, 'id' | 'impressions' | 'clicks'> & { id?: string }): ActionResult<Advertisement> => {
      if (!input.title.trim() || !input.advertiser.trim()) {
        return { ok: false, error: 'Title and advertiser name are required.' };
      }
      if (input.id) {
        const existing = db.ads.find((a) => a.id === input.id);
        if (!existing) return { ok: false, error: 'Advertisement not found.' };
        const updated: Advertisement = { ...existing, ...input, id: existing.id };
        commitDb((prev) => ({
          ...prev,
          ads: prev.ads.map((a) => (a.id === input.id ? updated : a)),
        }));
        toast('Advertisement updated', 'success');
        return { ok: true, data: updated };
      }
      const created: Advertisement = {
        ...input,
        id: generateId('ad'),
        impressions: 0,
        clicks: 0,
      };
      commitDb((prev) => ({ ...prev, ads: [created, ...prev.ads] }));
      toast('Advertisement created', 'success');
      return { ok: true, data: created };
    },
    [db.ads, commitDb, toast]
  );

  const deleteAd = useCallback(
    (id: string) => {
      commitDb((prev) => ({ ...prev, ads: prev.ads.filter((a) => a.id !== id) }));
      toast('Advertisement deleted', 'info');
    },
    [commitDb, toast]
  );

  const toggleAdActive = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        ads: prev.ads.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
      }));
      toast('Advertisement visibility updated', 'info');
    },
    [commitDb, toast]
  );

  // Videos
  const upsertVideo = useCallback(
    (input: Omit<VideoItem, 'id' | 'views' | 'publishedAt'> & { id?: string }): ActionResult<VideoItem> => {
      if (!input.title.trim()) return { ok: false, error: 'Video title is required.' };
      if (input.id) {
        const existing = db.videos.find((v) => v.id === input.id);
        if (!existing) return { ok: false, error: 'Video not found.' };
        const updated: VideoItem = { ...existing, ...input, id: existing.id };
        commitDb((prev) => ({
          ...prev,
          videos: prev.videos.map((v) => (v.id === input.id ? updated : v)),
        }));
        toast('Video updated', 'success');
        return { ok: true, data: updated };
      }
      const created: VideoItem = {
        ...input,
        id: generateId('vid'),
        views: 0,
        publishedAt: new Date().toISOString(),
      };
      commitDb((prev) => ({ ...prev, videos: [created, ...prev.videos] }));
      toast('Video added', 'success');
      return { ok: true, data: created };
    },
    [db.videos, commitDb, toast]
  );

  const deleteVideo = useCallback(
    (id: string) => {
      commitDb((prev) => ({ ...prev, videos: prev.videos.filter((v) => v.id !== id) }));
      toast('Video removed', 'info');
    },
    [commitDb, toast]
  );

  // Gallery
  const upsertGalleryItem = useCallback(
    (input: Omit<GalleryItem, 'id' | 'publishedAt'> & { id?: string }): ActionResult<GalleryItem> => {
      if (!input.title.trim()) return { ok: false, error: 'Title is required.' };
      if (input.id) {
        const existing = db.gallery.find((g) => g.id === input.id);
        if (!existing) return { ok: false, error: 'Gallery item not found.' };
        const updated: GalleryItem = { ...existing, ...input, id: existing.id };
        commitDb((prev) => ({
          ...prev,
          gallery: prev.gallery.map((g) => (g.id === input.id ? updated : g)),
        }));
        toast('Photo updated', 'success');
        return { ok: true, data: updated };
      }
      const created: GalleryItem = {
        ...input,
        id: generateId('gal'),
        publishedAt: new Date().toISOString().slice(0, 10),
      };
      commitDb((prev) => ({ ...prev, gallery: [created, ...prev.gallery] }));
      toast('Photo added to gallery', 'success');
      return { ok: true, data: created };
    },
    [db.gallery, commitDb, toast]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      commitDb((prev) => ({ ...prev, gallery: prev.gallery.filter((g) => g.id !== id) }));
      toast('Photo removed from gallery', 'info');
    },
    [commitDb, toast]
  );

  // Media
  const addMediaAsset = useCallback(
    (input: Omit<MediaAsset, 'id' | 'uploadedAt'>): ActionResult<MediaAsset> => {
      if (!input.title.trim()) return { ok: false, error: 'Asset title is required.' };
      const created: MediaAsset = {
        ...input,
        id: generateId('med'),
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      commitDb((prev) => ({ ...prev, media: [created, ...prev.media] }));
      toast('Media asset uploaded (demo)', 'success');
      return { ok: true, data: created };
    },
    [commitDb, toast]
  );

  const deleteMediaAsset = useCallback(
    (id: string) => {
      commitDb((prev) => ({ ...prev, media: prev.media.filter((m) => m.id !== id) }));
      toast('Media asset deleted', 'info');
    },
    [commitDb, toast]
  );

  // Comments
  const addComment = useCallback(
    (articleId: string, authorName: string, authorEmail: string, content: string): ActionResult => {
      if (!authorName.trim() || !content.trim()) {
        return { ok: false, error: 'Name and comment text are required.' };
      }
      const article = db.articles.find((a) => a.id === articleId);
      if (!article) return { ok: false, error: 'Article not found.' };
      const created: CommentItem = {
        id: generateId('cmt'),
        articleId,
        articleTitle: article.headline,
        authorName: authorName.trim(),
        authorEmail: authorEmail.trim() || 'reader@example.com',
        content: content.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      commitDb((prev) => ({
        ...prev,
        comments: [created, ...prev.comments],
        notifications: [
          {
            id: generateId('not'),
            title: 'New Comment Awaiting Moderation',
            message: `${created.authorName} commented on "${article.headline}".`,
            type: 'system',
            targetRole: 'admin',
            articleId,
            read: false,
            createdAt: created.createdAt,
          },
          ...prev.notifications,
        ],
      }));
      toast('Comment submitted for moderation', 'success');
      return { ok: true };
    },
    [db.articles, commitDb, toast]
  );

  const updateCommentStatus = useCallback(
    (id: string, status: CommentItem['status']) => {
      commitDb((prev) => ({
        ...prev,
        comments: prev.comments.map((c) => (c.id === id ? { ...c, status } : c)),
      }));
      toast(`Comment ${status}`, 'info');
    },
    [commitDb, toast]
  );

  const deleteComment = useCallback(
    (id: string) => {
      commitDb((prev) => ({ ...prev, comments: prev.comments.filter((c) => c.id !== id) }));
      toast('Comment deleted', 'info');
    },
    [commitDb, toast]
  );

  // Notifications
  const markNotificationRead = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [commitDb]
  );

  const markAllNotificationsRead = useCallback(
    (role?: NotificationItem['targetRole']) => {
      commitDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          !role || n.targetRole === role || n.targetRole === 'all' ? { ...n, read: true } : n
        ),
      }));
      toast('All notifications marked read', 'info');
    },
    [commitDb, toast]
  );

  const sendBroadcastNotification = useCallback(
    (title: string, message: string, targetRole: NotificationItem['targetRole'] = 'reader') => {
      if (!title.trim() || !message.trim()) return;
      commitDb((prev) => ({
        ...prev,
        notifications: [
          {
            id: generateId('not'),
            title: title.trim(),
            message: message.trim(),
            type: 'breaking',
            targetRole,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      toast('Demo push alert broadcast sent', 'success', title);
    },
    [commitDb, toast]
  );

  // Homepage & SEO
  const updateHomepageConfig = useCallback(
    (patch: Partial<HomepageConfig>) => {
      commitDb((prev) => ({
        ...prev,
        homepage: { ...prev.homepage, ...patch },
      }));
      toast('Homepage layout updated live', 'success');
    },
    [commitDb, toast]
  );

  const updateSeoConfig = useCallback(
    (patch: Partial<SeoConfig>) => {
      commitDb((prev) => ({
        ...prev,
        seo: { ...prev.seo, ...patch },
      }));
      toast('SEO settings saved', 'success');
    },
    [commitDb, toast]
  );

  // Live Broadcasting & Updates
  const upsertBroadcast = useCallback(
    (
      input: Omit<LiveBroadcast, 'id' | 'createdAt' | 'updatedAt' | 'demoViewerCount'> & {
        id?: string;
        demoViewerCount?: number;
      }
    ): ActionResult<LiveBroadcast> => {
      if (!input.titleEn.trim() && !input.titleHi.trim()) {
        return { ok: false, error: 'Broadcast title is required.' };
      }
      if (!/^https?:\/\/.+/i.test(input.streamUrl.trim())) {
        return { ok: false, error: 'Please enter a valid http(s) stream URL.' };
      }
      const now = new Date().toISOString();
      if (input.id) {
        const existing = db.broadcasts.find((b) => b.id === input.id);
        if (!existing) return { ok: false, error: 'Broadcast not found.' };
        const updated: LiveBroadcast = {
          ...existing,
          ...input,
          id: existing.id,
          demoViewerCount: input.demoViewerCount ?? existing.demoViewerCount,
          updatedAt: now,
        };
        commitDb((prev) => ({
          ...prev,
          broadcasts: prev.broadcasts.map((b) => {
            if (b.id === updated.id) return updated;
            // Enforce single active live broadcast
            if (updated.status === 'live' && b.status === 'live') {
              return { ...b, status: 'ended', endedAt: now, updatedAt: now };
            }
            return b;
          }),
          activities: [
            makeActivity(currentUser?.name ?? 'Admin', currentUser?.role ?? 'admin', 'Updated Broadcast', updated.titleEn),
            ...prev.activities.slice(0, 29),
          ],
        }));
        toast('Broadcast updated', 'success');
        return { ok: true, data: updated };
      }
      const created: LiveBroadcast = {
        ...input,
        id: generateId('brd'),
        demoViewerCount: input.status === 'live' ? input.demoViewerCount ?? 420 : 0,
        startedAt: input.status === 'live' ? now : undefined,
        createdAt: now,
        updatedAt: now,
      };
      commitDb((prev) => ({
        ...prev,
        broadcasts: [
          created,
          ...prev.broadcasts.map((b) =>
            created.status === 'live' && b.status === 'live'
              ? { ...b, status: 'ended' as const, endedAt: now, updatedAt: now }
              : b
          ),
        ],
        activities: [
          makeActivity(currentUser?.name ?? 'Admin', currentUser?.role ?? 'admin', 'Created Broadcast', created.titleEn),
          ...prev.activities.slice(0, 29),
        ],
      }));
      toast('Broadcast created', 'success');
      return { ok: true, data: created };
    },
    [db.broadcasts, currentUser, commitDb, toast]
  );

  const deleteBroadcast = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        broadcasts: prev.broadcasts.filter((b) => b.id !== id),
      }));
      toast('Broadcast deleted', 'info');
    },
    [commitDb, toast]
  );

  const startBroadcastLive = useCallback(
    (id: string): ActionResult<LiveBroadcast> => {
      const target = db.broadcasts.find((b) => b.id === id);
      if (!target) return { ok: false, error: 'Broadcast not found.' };
      if (!/^https?:\/\/.+/i.test(target.streamUrl.trim())) {
        return { ok: false, error: 'Cannot start live without a valid stream URL.' };
      }
      const now = new Date().toISOString();
      const liveItem: LiveBroadcast = {
        ...target,
        status: 'live',
        startedAt: now,
        endedAt: undefined,
        demoViewerCount: target.demoViewerCount > 0 ? target.demoViewerCount : 856,
        updatedAt: now,
      };
      commitDb((prev) => ({
        ...prev,
        broadcasts: prev.broadcasts.map((b) => {
          if (b.id === id) return liveItem;
          if (b.status === 'live') return { ...b, status: 'ended', endedAt: now, updatedAt: now };
          return b;
        }),
        notifications: [
          {
            id: generateId('not'),
            title: `LIVE NOW: ${target.titleEn}`,
            message: target.descriptionEn,
            type: 'breaking',
            targetRole: 'reader',
            read: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        activities: [
          makeActivity(currentUser?.name ?? 'Admin', currentUser?.role ?? 'admin', 'Started Live Broadcast', target.titleEn),
          ...prev.activities.slice(0, 29),
        ],
      }));
      toast('Broadcast is now LIVE (demo)', 'success', target.titleEn);
      return { ok: true, data: liveItem };
    },
    [db.broadcasts, currentUser, commitDb, toast]
  );

  const endBroadcastLive = useCallback(
    (id: string): ActionResult<LiveBroadcast> => {
      const target = db.broadcasts.find((b) => b.id === id);
      if (!target) return { ok: false, error: 'Broadcast not found.' };
      const now = new Date().toISOString();
      const ended: LiveBroadcast = {
        ...target,
        status: 'ended',
        endedAt: now,
        demoViewerCount: 0,
        updatedAt: now,
      };
      commitDb((prev) => ({
        ...prev,
        broadcasts: prev.broadcasts.map((b) => (b.id === id ? ended : b)),
        activities: [
          makeActivity(currentUser?.name ?? 'Admin', currentUser?.role ?? 'admin', 'Ended Live Broadcast', target.titleEn),
          ...prev.activities.slice(0, 29),
        ],
      }));
      toast('Live broadcast ended', 'info', target.titleEn);
      return { ok: true, data: ended };
    },
    [db.broadcasts, currentUser, commitDb, toast]
  );

  const cancelBroadcast = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      commitDb((prev) => ({
        ...prev,
        broadcasts: prev.broadcasts.map((b) =>
          b.id === id ? { ...b, status: 'cancelled', demoViewerCount: 0, updatedAt: now } : b
        ),
      }));
      toast('Broadcast cancelled', 'warning');
    },
    [commitDb, toast]
  );

  const upsertLiveUpdate = useCallback(
    (input: Omit<LiveUpdate, 'id' | 'createdAt'> & { id?: string }): ActionResult<LiveUpdate> => {
      if (!input.titleEn.trim() && !input.titleHi.trim()) {
        return { ok: false, error: 'Update headline is required.' };
      }
      if (input.id) {
        const existing = db.liveUpdates.find((u) => u.id === input.id);
        if (!existing) return { ok: false, error: 'Update not found.' };
        const updated: LiveUpdate = { ...existing, ...input, id: existing.id };
        commitDb((prev) => ({
          ...prev,
          liveUpdates: prev.liveUpdates.map((u) => (u.id === input.id ? updated : u)),
        }));
        toast('Live update saved', 'success');
        return { ok: true, data: updated };
      }
      const created: LiveUpdate = {
        ...input,
        id: generateId('upd'),
        createdAt: new Date().toISOString(),
      };
      commitDb((prev) => ({
        ...prev,
        liveUpdates: [created, ...prev.liveUpdates],
      }));
      toast('Live update posted', 'success');
      return { ok: true, data: created };
    },
    [db.liveUpdates, commitDb, toast]
  );

  const deleteLiveUpdate = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        liveUpdates: prev.liveUpdates.filter((u) => u.id !== id),
      }));
      toast('Live update deleted', 'info');
    },
    [commitDb, toast]
  );

  // Demo Controls
  const resetDemoData = useCallback(() => {
    const fresh = clearDatabase();
    setDb(fresh);
    setBookmarks([]);
    saveBookmarks([]);
    toast('Demo database reset to clean seed state', 'success');
  }, [toast]);

  const restoreSampleArticles = useCallback(() => {
    const fresh = createSeedDatabase();
    commitDb((prev) => ({
      ...prev,
      articles: fresh.articles,
      homepage: fresh.homepage,
    }));
    toast('Sample articles restored without duplicates', 'success');
  }, [commitDb, toast]);

  const value = useMemo<AppStoreValue>(
    () => ({
      db,
      hydrated,
      currentUser,
      bookmarks,
      fontSize,
      toasts,
      toast,
      dismissToast,
      login,
      logout,
      toggleBookmark,
      isBookmarked,
      clearBookmarks,
      setFontSize,
      subscribeNewsletter,
      createArticle,
      updateArticle,
      deleteArticle,
      transitionArticleStatus,
      incrementArticleViews,
      incrementArticleShares,
      upsertCategory,
      deleteCategory,
      upsertDistrict,
      deleteDistrict,
      toggleDistrictActive,
      upsertReporter,
      toggleReporterStatus,
      upsertAd,
      deleteAd,
      toggleAdActive,
      upsertVideo,
      deleteVideo,
      upsertGalleryItem,
      deleteGalleryItem,
      addMediaAsset,
      deleteMediaAsset,
      addComment,
      updateCommentStatus,
      deleteComment,
      markNotificationRead,
      markAllNotificationsRead,
      sendBroadcastNotification,
      updateHomepageConfig,
      updateSeoConfig,
      upsertBroadcast,
      deleteBroadcast,
      startBroadcastLive,
      endBroadcastLive,
      cancelBroadcast,
      upsertLiveUpdate,
      deleteLiveUpdate,
      resetDemoData,
      restoreSampleArticles,
    }),
    [
      db,
      hydrated,
      currentUser,
      bookmarks,
      fontSize,
      toasts,
      toast,
      dismissToast,
      login,
      logout,
      toggleBookmark,
      isBookmarked,
      clearBookmarks,
      setFontSize,
      subscribeNewsletter,
      createArticle,
      updateArticle,
      deleteArticle,
      transitionArticleStatus,
      incrementArticleViews,
      incrementArticleShares,
      upsertCategory,
      deleteCategory,
      upsertDistrict,
      deleteDistrict,
      toggleDistrictActive,
      upsertReporter,
      toggleReporterStatus,
      upsertAd,
      deleteAd,
      toggleAdActive,
      upsertVideo,
      deleteVideo,
      upsertGalleryItem,
      deleteGalleryItem,
      addMediaAsset,
      deleteMediaAsset,
      addComment,
      updateCommentStatus,
      deleteComment,
      markNotificationRead,
      markAllNotificationsRead,
      sendBroadcastNotification,
      updateHomepageConfig,
      updateSeoConfig,
      upsertBroadcast,
      deleteBroadcast,
      startBroadcastLive,
      endBroadcastLive,
      cancelBroadcast,
      upsertLiveUpdate,
      deleteLiveUpdate,
      resetDemoData,
      restoreSampleArticles,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
