import { keepsCookies } from '@/lib/browserStorage';
import type { Portfolio } from '@/lib/portfolioChoice';
import { addressAfter, linkTo } from '@/lib/portfolioLinks';

/** The visitor is in this portfolio: the page opens on it from now on, without the wheel. */
export async function remember(portfolio: Portfolio): Promise<void> {
  // Why not `document.cookie`: Safari forgets after a week what a page writes by itself, and the server has the rules.
  // Why keepalive: the visitor may leave at once.
  await fetch(linkTo(portfolio), { method: 'HEAD', keepalive: true }).catch(console.error);
}

/** The address loses what brought the visitor back to the wheel, then follows them into a portfolio. */
export function tidyAddress(way: { left: Portfolio | undefined; entered?: Portfolio }) {
  const address = addressAfter({ ...way, isRemembered: keepsCookies() }, window.location);
  window.history.replaceState(window.history.state, '', address);
}
