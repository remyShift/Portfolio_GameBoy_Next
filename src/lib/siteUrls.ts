import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';
import { addressOf, type SitePage } from './addresses';

// Why: remy-shift.dev redirects to www. An address given to a search engine has to be the one that answers.
export const SITE_URL = 'https://www.remy-shift.dev';

interface SitemapPage {
  url: string;
  alternates: { languages: Record<string, string> };
}

export function pageUrl(page: SitePage, locale: Locale): string {
  return SITE_URL + addressOf(page, locale);
}

/** The home page in each language, as search engines name them. The bare address chooses one for the others. */
export function translatedHomes(): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, pageUrl('wheel', locale)])),
    'x-default': SITE_URL + addressOf('wheel'),
  };
}

/** The home page in every language. A portfolio has its own address, but says the same career there (ADR 0002). */
export function sitemapPages(): SitemapPage[] {
  return routing.locales.map((locale) => ({
    url: pageUrl('wheel', locale),
    alternates: { languages: translatedHomes() },
  }));
}
