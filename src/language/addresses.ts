import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';

/** The address of the page that the visitor is on, in this language. The site has one page (ADR 0002). */
export function addressIn(locale: Locale, { search, hash }: Pick<Location, 'search' | 'hash'>): string {
  const home = locale === routing.defaultLocale ? '/' : `/${locale}`;
  return home + search + hash;
}

/**
 * The link to the page in this language. The server settles the language there, which it only does when the link names it.
 * `search` is what the next page has to know.
 */
export function linkIn(locale: Locale, search: string): string {
  return `/${locale}${search}`;
}
