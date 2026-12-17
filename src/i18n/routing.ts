import type { Locale } from '@/types/locale';
import { defineRouting } from 'next-intl/routing';

/** What next-intl calls it by default. A change of language writes it too. */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'en',
  localePrefix: 'always',
  localeCookie: { name: LOCALE_COOKIE },
  // Why: next-intl would name the translations of every page, and only those of the home page are for search engines.
  alternateLinks: false,
});

/** The language to switch to: the site has two. */
export function otherLocaleThan(locale: Locale): Locale {
  return routing.locales.find((candidate) => candidate !== locale) ?? locale;
}
