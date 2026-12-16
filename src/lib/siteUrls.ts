import type { Locale } from 'next-intl';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { type Portfolio, PORTFOLIO_KEY } from './portfolioChoice';

// Why: remy-shift.dev redirects to www. An address given to a search engine has to be the one that answers.
export const SITE_URL = 'https://www.remy-shift.dev';

// The portfolio holds everything on its home page. Every other address is a redirect or a 404 (ADR 0002).
const PAGES = ['/'];

interface SitemapPage {
  url: string;
  alternates: { languages: Record<string, string> };
}

export function pageUrl(path: string, locale: Locale): string {
  return SITE_URL + getPathname({ href: path, locale });
}

/** The home page with a given portfolio, for someone who has not chosen any. */
export function sharedUrl(portfolio: Portfolio, locale: Locale): string {
  return `${pageUrl('/', locale)}?${PORTFOLIO_KEY}=${portfolio}`;
}

/** Every page in every language, each with the address of its translations. */
export function sitemapPages(): SitemapPage[] {
  return PAGES.flatMap((path) => {
    const languages = Object.fromEntries(routing.locales.map((locale) => [locale, pageUrl(path, locale)]));
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
