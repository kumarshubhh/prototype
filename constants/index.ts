import type { AdPlacement, ArticleStatus, StateCode } from '@/types';

export const BRAND = {
  name: 'E NEWS 24 UK AND UP',
  shortName: 'E NEWS 24',
  subtitle: 'UK & UP',
  tagline: 'Fastest & Most Trusted Regional News from Uttar Pradesh, Uttarakhand, India & the World',
  hindiTagline: 'उत्तर प्रदेश, उत्तराखंड, देश और दुनिया की सबसे तेज़ और विश्वसनीय ख़बरें',
  proposalRef: 'SD/2026/EN24-101',
  colors: {
    primary: '#1746A2',
    primaryDark: '#10347A',
    breaking: '#E31B32',
    navy: '#101828',
    surface: '#F5F7FB',
    white: '#FFFFFF',
  },
} as const;

export const STORAGE_KEYS = {
  DB: 'enews24_demo_db_v1',
  AUTH: 'enews24_demo_auth_v1',
  BOOKMARKS: 'enews24_demo_bookmarks_v1',
  FONT_SIZE: 'enews24_demo_font_size_v1',
  READER_NOTIFS: 'enews24_demo_reader_notifs_v1',
} as const;

export const DB_VERSION = 1;

export const STATUS_META: Record<
  ArticleStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  draft: {
    label: 'Draft',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
  pending: {
    label: 'Pending Approval',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  approved: {
    label: 'Approved',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  published: {
    label: 'Published',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  scheduled: {
    label: 'Scheduled',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
  },
};

export const STATE_META: Record<StateCode, { name: string; hindiName: string; slug: string }> = {
  UP: { name: 'Uttar Pradesh', hindiName: 'उत्तर प्रदेश', slug: 'uttar-pradesh' },
  UK: { name: 'Uttarakhand', hindiName: 'उत्तराखंड', slug: 'uttarakhand' },
  NATIONAL: { name: 'National', hindiName: 'देश', slug: 'national' },
  INTERNATIONAL: { name: 'International', hindiName: 'विदेश', slug: 'international' },
};

export const AD_PLACEMENT_META: Record<AdPlacement, { label: string; dimensions: string }> = {
  homepage_top: { label: 'Homepage Top Banner', dimensions: '970 × 120 / Responsive' },
  homepage_sidebar: { label: 'Homepage Sidebar', dimensions: '300 × 250 / Square' },
  article_inline: { label: 'Article Page Banner', dimensions: '728 × 90 / Inline' },
  category_banner: { label: 'Category Page Banner', dimensions: '970 × 110 / Strip' },
  footer_banner: { label: 'Footer Banner', dimensions: '970 × 100 / Wide' },
};

export const PRIMARY_NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Uttar Pradesh', href: '/state/uttar-pradesh' },
  { label: 'Uttarakhand', href: '/state/uttarakhand' },
  { label: 'Districts', href: '/districts' },
  { label: 'National', href: '/national' },
  { label: 'International', href: '/international' },
  { label: 'Politics', href: '/category/politics' },
  { label: 'Crime', href: '/category/crime' },
  { label: 'Education', href: '/category/education' },
  { label: 'Sports', href: '/category/sports' },
  { label: 'Business', href: '/category/business' },
  { label: 'Entertainment', href: '/category/entertainment' },
  { label: 'Technology', href: '/category/technology' },
  { label: 'Videos', href: '/videos' },
  { label: 'Gallery', href: '/gallery' },
] as const;

export const DEMO_ACCOUNTS = [
  {
    role: 'admin' as const,
    name: 'Rajesh Sharma',
    title: 'Chief Editor & Admin',
    email: 'admin@enews24.demo',
    password: 'Admin@123',
    redirect: '/admin',
  },
  {
    role: 'reporter' as const,
    name: 'Ankit Verma',
    title: 'Senior Reporter — Lucknow (UP)',
    email: 'reporter@enews24.demo',
    password: 'Reporter@123',
    redirect: '/reporter',
  },
  {
    role: 'reader' as const,
    name: 'Priya Nautiyal',
    title: 'Registered Reader',
    email: 'reader@enews24.demo',
    password: 'Reader@123',
    redirect: '/',
  },
] as const;

export const FONT_SIZE_CLASSES = {
  sm: 'text-[15px] leading-7',
  md: 'text-[17px] leading-8',
  lg: 'text-[19px] leading-9',
  xl: 'text-[21px] leading-10',
} as const;

export type FontSizeKey = keyof typeof FONT_SIZE_CLASSES;
