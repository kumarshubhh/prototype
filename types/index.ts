export type UserRole = 'admin' | 'reporter' | 'reader';

export type ArticleStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'published'
  | 'scheduled';

export type StateCode = 'UP' | 'UK' | 'NATIONAL' | 'INTERNATIONAL';

export type AdPlacement =
  | 'homepage_top'
  | 'homepage_sidebar'
  | 'article_inline'
  | 'category_banner'
  | 'footer_banner';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Demo only - never do this in production
  role: UserRole;
  avatar?: string;
  phone?: string;
  reporterId?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Reporter {
  id: string;
  reporterCode: string;
  name: string;
  email: string;
  phone: string;
  state: 'UP' | 'UK';
  districtSlug: string;
  beat: string;
  bio: string;
  avatar: string;
  status: 'active' | 'inactive';
  joinedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  description: string;
  color: string;
  order: number;
  active: boolean;
}

export interface District {
  id: string;
  slug: string;
  name: string;
  hindiName: string;
  state: 'UP' | 'UK';
  division: string;
  active: boolean;
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  headlineHi?: string;
  subheadline: string;
  subheadlineHi?: string;
  summary: string;
  summaryHi?: string;
  content: string; // Paragraphs separated by blank lines
  contentHi?: string;
  captionEn?: string;
  captionHi?: string;
  categorySlug: string;
  state: StateCode;
  districtSlug?: string;
  reporterId: string;
  reporterName: string;
  featuredImage: string;
  galleryImages: string[];
  altText: string;
  videoUrl?: string;
  tags: string[];
  language: 'en' | 'hi' | 'bilingual';
  status: ArticleStatus;
  isBreaking: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isLiveCoverage?: boolean;
  broadcastId?: string;
  views: number;
  shares: number;
  readTimeMinutes: number;
  seoTitle?: string;
  seoDescription?: string;
  rejectionReason?: string;
  adminNotes?: string;
  scheduledFor?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type BroadcastStatus =
  | 'draft'
  | 'scheduled'
  | 'live'
  | 'ended'
  | 'cancelled'
  | 'offline';

export type StreamProvider = 'youtube' | 'hls' | 'mp4';

export interface LiveBroadcast {
  id: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  categorySlug: string;
  thumbnail: string;
  provider: StreamProvider;
  streamUrl: string;
  recordingUrl?: string;
  scheduledAt: string;
  startedAt?: string;
  endedAt?: string;
  durationMinutes: number;
  status: BroadcastStatus;
  demoViewerCount: number; // Simulated only - always labeled as demo
  anchorName: string;
  isDemoStream: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LiveUpdate {
  id: string;
  broadcastId?: string;
  titleEn: string;
  titleHi: string;
  contentEn: string;
  contentHi: string;
  categorySlug: string;
  relatedArticleSlug?: string;
  createdAt: string;
}

export interface Advertisement {
  id: string;
  title: string;
  advertiser: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  startDate: string;
  endDate: string;
  active: boolean;
  impressions: number;
  clicks: number;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  categorySlug: string;
  state: StateCode;
  districtSlug?: string;
  thumbnail: string;
  videoUrl: string;
  duration: string;
  views: number;
  publishedAt: string;
  featured: boolean;
  isLiveSimulation?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  categorySlug: string;
  state: StateCode;
  districtSlug?: string;
  imageUrl: string;
  photographer: string;
  publishedAt: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  fileName: string;
  type: 'image' | 'banner' | 'video_thumb';
  url: string;
  dimensions: string;
  sizeLabel: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface CommentItem {
  id: string;
  articleId: string;
  articleTitle: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'submission' | 'approval' | 'rejection' | 'publish' | 'breaking' | 'system' | 'reporter';
  targetRole: 'all' | 'admin' | 'reporter' | 'reader';
  targetUserId?: string;
  articleId?: string;
  read: boolean;
  createdAt: string;
}

export interface HomepageSectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface HomepageConfig {
  heroArticleId: string;
  featuredArticleIds: string[];
  trendingArticleIds: string[];
  breakingHeadlines: string[];
  tickerEnabled: boolean;
  sections: HomepageSectionConfig[];
}

export interface SeoConfig {
  siteName: string;
  tagline: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string;
  canonicalBaseUrl: string;
  twitterHandle: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  gaMeasurementId: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  detail: string;
  timestamp: string;
}

export interface AppDatabase {
  version: number;
  articles: Article[];
  categories: Category[];
  districts: District[];
  reporters: Reporter[];
  users: User[];
  ads: Advertisement[];
  videos: VideoItem[];
  gallery: GalleryItem[];
  media: MediaAsset[];
  comments: CommentItem[];
  notifications: NotificationItem[];
  homepage: HomepageConfig;
  seo: SeoConfig;
  activities: ActivityLog[];
  newsletterEmails: string[];
  broadcasts: LiveBroadcast[];
  liveUpdates: LiveUpdate[];
}
