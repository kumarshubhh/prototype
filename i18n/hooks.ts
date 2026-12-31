export { useI18n } from './provider';
import type { Locale } from './config';

/**
 * Picks localized editorial text with graceful fallback metadata
 * so we never claim an untranslated article is translated.
 */
export function pickBilingualText(
  lang: Locale,
  enText: string,
  hiText?: string
): { text: string; isFallback: boolean } {
  if (lang === 'hi') {
    if (hiText && hiText.trim().length > 0) {
      return { text: hiText, isFallback: false };
    }
    return { text: enText, isFallback: true };
  }
  return { text: enText, isFallback: false };
}
