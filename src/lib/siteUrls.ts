import type { Locale } from 'next-intl';
import { VALID_PATHS } from '@/constants/validPaths';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// Why: remy-shift.dev redirects to www. An address given to a search engine has to be the one that answers.
export const SITE_URL = 'https://www.remy-shift.dev';

interface SitemapPage {
  url: string;
  alternates: { languages: Record<string, string> };
}

export function pageUrl(path: string, locale: Locale): string {
  return SITE_URL + getPathname({ href: path, locale });
}

/** Every page in every language, each with the address of its translations. */
export function sitemapPages(): SitemapPage[] {
  return VALID_PATHS.flatMap((path) => {
    const languages = Object.fromEntries(routing.locales.map((locale) => [locale, pageUrl(path, locale)]));
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
