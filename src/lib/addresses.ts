import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';
import { type Portfolio, PORTFOLIOS } from './portfolioChoice';

/** What has an address in each language: every portfolio, and the wheel on the home page (ADR 0002). */
export type SitePage = Portfolio | 'wheel';

const PAGES: readonly SitePage[] = ['wheel', ...PORTFOLIOS];

/** Without a language, the one that the site completes with the language of the visitor. */
export function addressOf(page: SitePage, locale?: Locale): string {
  return (locale ? `/${locale}` : '') + pathOf(page) || '/';
}

/** The page that an address leads to, even when it does not name the language. */
export function pageAt(pathname: string): SitePage | undefined {
  const { path } = partsOf(pathname);
  return PAGES.find((page) => pathOf(page) === path);
}

interface AddressParts {
  /** None when the address does not name it. */
  locale: Locale | undefined;
  /** What comes after the language. Empty on the home page. */
  path: string;
}

export function partsOf(pathname: string): AddressParts {
  const [first = '', ...others] = decoded(pathname).split('/').slice(1);
  // Why: the keyboard of a phone writes a capital by itself.
  const locale = routing.locales.find((candidate) => candidate === first.toLowerCase());
  const names = locale || first === '' ? others : [first, ...others];
  return { locale, path: names.map((name) => `/${name}`).join('') };
}

/** After the language. */
function pathOf(page: SitePage): string {
  return page === 'wheel' ? '' : `/${page}`;
}

/** The same name can be written `door%2Dto%2Ddoor`, and next-intl would find its page. */
function decoded(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}
