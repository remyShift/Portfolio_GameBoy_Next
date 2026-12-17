import { LEAVING_KEY, type Portfolio, PORTFOLIO_KEY, portfolioNamed } from './portfolioChoice';

/** The home page in the same language, with this portfolio. The server remembers it along the way. */
export function linkTo(portfolio: Portfolio): string {
  return `?${PORTFOLIO_KEY}=${portfolio}`;
}

/** The wheel, in the same language, for who leaves this portfolio. A whole page: each portfolio has its own (ADR 0001). */
export function linkToTheWheel(left: Portfolio): string {
  return `?${LEAVING_KEY}=${left}`;
}

/** The one that the visitor leaves, when a link of a portfolio brought them to the wheel. */
export function portfolioLeftIn(search: string): Portfolio | undefined {
  return portfolioNamed(new URLSearchParams(search).get(LEAVING_KEY));
}

/** The address where a reload finds this portfolio, in the language of `pathname`. */
export function addressOf(portfolio: Portfolio, pathname: string, { isRemembered }: { isRemembered: boolean }): string {
  return isRemembered ? pathname : pathname + linkTo(portfolio);
}
