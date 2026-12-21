import { routing } from '@/i18n/routing';
import { addressOf, pageAt, partsOf, type SitePage } from './addresses';
import { drawPortfolio, ON_THE_WHEEL, type Portfolio, portfolioNamed } from './portfolioChoice';

interface Visit {
  pathname: string;
  /** What the address says after its path. */
  search: string;
  /** The address of the page whose link the visitor followed, from the header `Referer`. */
  cameFrom: string | null;
  /** Nothing is drawn for a robot, nor for a page that asks for another one in advance. */
  isSomeoneWatching: boolean;
  /** What the draw is made from, from 0 up to 1. */
  chance: number;
}

type Answer =
  /** The page that has this address. */
  | { kind: 'page' }
  /** The wheel, over the portfolio that was drawn. */
  | { kind: 'wheel'; innerRoute: string }
  /** Another address. It may not name the language, which is settled there. */
  | { kind: 'redirect'; address: string }
  | { kind: 'unknown' };

/** The page of a portfolio of the wheel, with the wheel over it. It only answers under the address of the home page. */
const UNDER_THE_WHEEL = '/wheel';

/** What the site answers at an address. */
export function answerTo(visit: Visit): Answer {
  const page = pageAt(visit.pathname);
  if (page === 'wheel') return homeAnswerTo(visit);
  if (page) return { kind: 'page' };
  return isUnderTheWheel(visit.pathname) ? redirectTo('wheel', visit) : { kind: 'unknown' };
}

function homeAnswerTo(visit: Visit): Answer {
  const formerPage = pageOfFormerLink(visit.search);
  if (formerPage) return redirectTo(formerPage, visit);
  if (!visit.isSomeoneWatching) return { kind: 'page' };

  const { locale = routing.defaultLocale } = partsOf(visit.pathname);
  const drawn = drawPortfolio(visit.chance, portfolioAt(visit.cameFrom));
  return { kind: 'wheel', innerRoute: addressOf(drawn, locale) + UNDER_THE_WHEEL };
}

function isUnderTheWheel(pathname: string): boolean {
  const { path } = partsOf(pathname);
  return ON_THE_WHEEL.some((portfolio) => path === addressOf(portfolio) + UNDER_THE_WHEEL);
}

// Why: links with these are still around, in mails and on other sites. Every portfolio used to answer on the home page.
const FORMER_PORTFOLIO_KEY = 'portfolio';
const FORMER_LEAVING_KEY = 'leaving';

function pageOfFormerLink(search: string): SitePage | undefined {
  const parameters = new URLSearchParams(search);
  if (parameters.has(FORMER_PORTFOLIO_KEY)) return portfolioNamed(parameters.get(FORMER_PORTFOLIO_KEY)) ?? 'wheel';
  return parameters.has(FORMER_LEAVING_KEY) ? 'wheel' : undefined;
}

/** The same language, if the address names one, and the same parameters but for the former ones. */
function redirectTo(page: SitePage, { pathname, search }: Visit): Answer {
  const { locale } = partsOf(pathname);
  const parameters = new URLSearchParams(search);
  parameters.delete(FORMER_PORTFOLIO_KEY);
  parameters.delete(FORMER_LEAVING_KEY);
  const rest = parameters.size > 0 ? `?${parameters}` : '';
  return { kind: 'redirect', address: addressOf(page, locale) + rest };
}

/** The portfolio that the visitor leaves, when one of its links brought them. */
function portfolioAt(address: string | null): Portfolio | undefined {
  if (!address || !URL.canParse(address)) return undefined;
  return portfolioNamed(pageAt(new URL(address).pathname));
}
