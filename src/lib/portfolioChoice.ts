import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';

/**
 * The portfolios that the home page can show. A new one is a name here, and its pages under `[locale]/<name>/`.
 * The same name goes in the cookie and in the links that force a portfolio.
 */
export const PORTFOLIOS = ['gameboy', 'door-to-door'] as const;

export type Portfolio = (typeof PORTFOLIOS)[number];

/** The name of the cookie, and of the parameter of a link. */
export const PORTFOLIO_KEY = 'portfolio';

/** The name of the parameter of the link that brings the wheel back. Its value is the portfolio that the visitor leaves. */
export const LEAVING_KEY = 'leaving';

/** The one that answers when nothing is chosen, on the route of the home page itself. */
export const FIRST_PORTFOLIO: Portfolio = 'gameboy';

interface Visit {
  pathname: string;
  /** The portfolio named by the link. */
  asked: string | null;
  /** The portfolio that the visitor leaves for the wheel, named by the link. */
  left: string | null;
  /** The portfolio named by the cookie. */
  remembered: string | undefined;
  /** Nothing is drawn for a robot, nor for a page that asks for another one in advance. */
  isSomeoneWatching: boolean;
  /** What the draw is made from, from 0 up to 1. */
  chance: number;
}

interface Home {
  portfolio: Portfolio;
  /** The pages to show under the address of the home page. None when they are those of the home page itself. */
  innerRoute: string | null;
  /** The link chose it for the visitor. The wheel does not: only going in does. */
  isToRemember: boolean;
  /** Whether the browser may show this answer again. The next one differs once the visitor has a portfolio. */
  canBeKept: boolean;
}

type Answer =
  ({ kind: 'home' } & Home) | { kind: 'redirect'; home: string; portfolio: Portfolio } | { kind: 'unknown' };

/** What the site shows at an address, to a visitor who may have chosen a portfolio. */
export function answerTo(visit: Visit): Answer {
  const { home, locale, page } = partsOf(visit.pathname);
  if (page === '') return { kind: 'home', ...homeOf(visit, locale) };

  const portfolio = PORTFOLIOS.find((candidate) => innerPagesOf(candidate).includes(decoded(page)));
  return portfolio ? { kind: 'redirect', home, portfolio } : { kind: 'unknown' };
}

function homeOf({ asked, left, remembered, isSomeoneWatching, chance }: Visit, locale: Locale): Home {
  const askedPortfolio = portfolioNamed(asked);
  const leftPortfolio = isSomeoneWatching ? portfolioNamed(left) : undefined;
  const rememberedPortfolio = leftPortfolio ? undefined : portfolioNamed(remembered);
  const chosen = askedPortfolio ?? rememberedPortfolio ?? (isSomeoneWatching ? undefined : FIRST_PORTFOLIO);
  if (chosen) {
    const isToRemember = askedPortfolio !== undefined;
    // Why its own page for a link: a robot that reads it shows this portfolio, and the wheel for the bare address.
    const innerRoute = chosen === FIRST_PORTFOLIO && !isToRemember ? null : `/${locale}/${chosen}`;
    return { portfolio: chosen, innerRoute, isToRemember, canBeKept: !isToRemember };
  }

  const drawn = drawPortfolio(chance, leftPortfolio);
  return {
    portfolio: drawn,
    innerRoute: `/${locale}/${underTheWheel(drawn)}`,
    isToRemember: false,
    canBeKept: false,
  };
}

/** Each one has the same chance, but for the one that the visitor has just had. `chance` goes from 0 up to 1. */
export function drawPortfolio(chance: number, left?: Portfolio): Portfolio {
  const others = PORTFOLIOS.filter((portfolio) => portfolio !== left);
  return others[Math.floor(chance * others.length)] ?? FIRST_PORTFOLIO;
}

/** The pages of a portfolio that only answer under the address of the home page. */
function innerPagesOf(portfolio: Portfolio): string[] {
  return [portfolio, underTheWheel(portfolio)];
}

/** The page of a portfolio that opens with the wheel turning over it. */
function underTheWheel(portfolio: Portfolio): string {
  return `${portfolio}/wheel`;
}

function partsOf(pathname: string): { home: string; locale: Locale; page: string } {
  const [first, ...others] = pathname.split('/').slice(1);
  const locale = routing.locales.find((candidate) => candidate === first);
  if (locale) return { home: `/${locale}`, locale, page: others.join('/') };
  return { home: '/', locale: routing.defaultLocale, page: pathname.slice(1) };
}

/** The same name can be written `door%2Dto%2Ddoor`, and next-intl would find its inner route. */
function decoded(page: string): string {
  try {
    return decodeURIComponent(page);
  } catch {
    return page;
  }
}

export function portfolioNamed(name: string | null | undefined): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio === name);
}
