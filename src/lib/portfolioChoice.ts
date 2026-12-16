import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';

/**
 * The portfolios that the home page can show. A new one is a name here, and its pages under `[locale]/<name>/`.
 * The same name goes in the cookie and in the links that force a portfolio.
 */
const PORTFOLIOS = ['gameboy', 'door-to-door'] as const;

export type Portfolio = (typeof PORTFOLIOS)[number];

/** The name of the cookie, and of the parameter of a link. */
export const PORTFOLIO_KEY = 'portfolio';

/** The one that answers when nothing is chosen. Its pages are those of the home page, without any inner route. */
const FIRST_PORTFOLIO: Portfolio = 'gameboy';

interface Visit {
  pathname: string;
  /** The portfolio named by the link. */
  asked: string | null;
  /** The portfolio named by the cookie. */
  remembered: string | undefined;
}

type Answer =
  | { kind: 'home'; portfolio: Portfolio; innerRoute: string | null; isAsked: boolean }
  | { kind: 'redirect'; home: string; portfolio: Portfolio }
  | { kind: 'unknown' };

/** What the site shows at an address, to a visitor who may have chosen a portfolio. */
export function answerTo({ pathname, asked, remembered }: Visit): Answer {
  const { home, locale, page } = partsOf(pathname);

  if (page === '') {
    const askedPortfolio = portfolioNamed(asked);
    const portfolio = askedPortfolio ?? portfolioNamed(remembered) ?? FIRST_PORTFOLIO;
    return {
      kind: 'home',
      portfolio,
      innerRoute: portfolio === FIRST_PORTFOLIO ? null : `/${locale}/${portfolio}`,
      isAsked: askedPortfolio !== undefined,
    };
  }

  const portfolio = portfolioNamed(decoded(page));
  if (portfolio === undefined || portfolio === FIRST_PORTFOLIO) return { kind: 'unknown' };
  return { kind: 'redirect', home, portfolio };
}

function partsOf(pathname: string): { home: string; locale: Locale; page: string } {
  const [first, ...others] = pathname.split('/').slice(1);
  const locale = routing.locales.find((candidate) => candidate === first);
  if (locale) return { home: `/${locale}`, locale, page: others.join('/') };
  return { home: '/', locale: routing.defaultLocale, page: pathname.slice(1) };
}

/** The same name can be written `door%2Dto%2Ddoor`, and next-intl would find its inner route. */
function decoded(page: string): string | null {
  try {
    return decodeURIComponent(page);
  } catch {
    return null;
  }
}

function portfolioNamed(name: string | null | undefined): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio === name);
}
