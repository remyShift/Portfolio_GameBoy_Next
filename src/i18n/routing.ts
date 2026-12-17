import type { Locale } from '@/types/locale';
import { defineRouting } from 'next-intl/routing';

/** What next-intl calls it by default. A change of language writes it too. */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  localeCookie: { name: LOCALE_COOKIE },
});

/** The language to switch to: the site has two. */
export function otherLocaleThan(locale: Locale): Locale {
  return routing.locales.find((candidate) => candidate !== locale) ?? locale;
}
