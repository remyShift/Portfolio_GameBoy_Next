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

/** The address where a reload finds this portfolio, in the language of `pathname`. */
export function addressOf(portfolio: Portfolio, pathname: string, { isRemembered }: { isRemembered: boolean }): string {
  return isRemembered ? pathname : pathname + linkTo(portfolio);
}
