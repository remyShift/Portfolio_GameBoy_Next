import { type Portfolio, PORTFOLIO_KEY } from '@/lib/portfolioChoice';

/** The home page in the same language, with this portfolio. The server remembers it along the way. */
export function linkTo(portfolio: Portfolio): string {
  return `?${PORTFOLIO_KEY}=${portfolio}`;
}

/** The visitor is in this portfolio: the page opens on it from now on, without the wheel. */
export async function remember(portfolio: Portfolio): Promise<void> {
  // Why not `document.cookie`: Safari forgets after a week what a page writes by itself, and the server has the rules.
  // Why keepalive: the visitor may leave at once.
  await fetch(linkTo(portfolio), { method: 'HEAD', keepalive: true }).catch(console.error);
}
