export type Locale = 'en' | 'hi';

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_STORAGE_KEY = 'enews24_demo_lang_v1';

export const LOCALES: Array<{ code: Locale; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'EN', nativeLabel: 'English' },
  { code: 'hi', label: 'हिंदी', nativeLabel: 'हिंदी (Hindi)' },
];
