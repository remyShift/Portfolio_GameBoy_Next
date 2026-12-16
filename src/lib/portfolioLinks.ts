import type { Locale } from 'next-intl';
import { LEAVING_KEY, type Portfolio, PORTFOLIO_KEY } from './portfolioChoice';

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
 * the one of the address, which may say what the visitor leaves.
 */
export function sameWheelIn(locale: Locale, search: string): string {
  return `/${locale}${search}`;
}

interface Address {
  pathname: string;
  search: string;
}

/** The address to show once the visitor is in the portfolio under the wheel: a reload must find it, not the wheel. */
export function addressOnceIn(
  portfolio: Portfolio,
  { pathname, search }: Address,
  { isRemembered }: { isRemembered: boolean },
): string {
  if (!isWheelAskedFor(search)) return pathname + search;
  return isRemembered ? pathname : pathname + linkTo(portfolio);
}

/** Whether the visitor came back to the wheel by themselves, from a portfolio. */
export function isWheelAskedFor(search: string): boolean {
  return new URLSearchParams(search).has(LEAVING_KEY);
}
