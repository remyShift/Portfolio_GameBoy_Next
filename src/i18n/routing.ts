import type { Locale } from 'next-intl';
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
});

/** The language to switch to: the site has two. */
export function otherLocaleThan(locale: Locale): Locale {
  return routing.locales.find((candidate) => candidate !== locale) ?? locale;
}
