import type { Locale } from 'next-intl';
import { LEAVING_KEY, type Portfolio, PORTFOLIO_KEY, portfolioNamed } from './portfolioChoice';

/** The home page in the same language, with this portfolio. The server remembers it along the way. */
export function linkTo(portfolio: Portfolio): string {
  return `?${PORTFOLIO_KEY}=${portfolio}`;
}

/** The wheel, in the same language, for who leaves this portfolio. A whole page: each portfolio has its own (ADR 0001). */
export function linkToTheWheel(left: Portfolio): string {
  return `?${LEAVING_KEY}=${left}`;
}

/**
 * The page of the wheel in this language. A whole page too: the server only shows the wheel to who opens one. `search` is
 * the one that the visitor came with, which may say what they leave.
 */
export function sameWheelIn(locale: Locale, search: string): string {
  return `/${locale}${search}`;
}

/** The one that the visitor leaves, when a link of a portfolio brought them to the wheel. */
export function portfolioLeftIn(search: string): Portfolio | undefined {
  return portfolioNamed(new URLSearchParams(search).get(LEAVING_KEY));
}

interface Way {
  /** The one that the visitor left for the wheel. None on a first visit, which keeps its address. */
  left: Portfolio | undefined;
  /** The one that they have gone into since. */
  entered?: Portfolio;
  isRemembered: boolean;
}

/** The address to show once the server has read who leaves what: a reload finds the last portfolio that they were in. */
export function addressAfter(
  { left, entered = left, isRemembered }: Way,
  { pathname, search }: Pick<Location, 'pathname' | 'search'>,
): string {
  if (!left || !entered) return pathname + search;
  return isRemembered ? pathname : pathname + linkTo(entered);
}
