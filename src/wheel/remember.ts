import { keepsCookies } from '@/lib/browserStorage';
import type { Portfolio } from '@/lib/portfolioChoice';
import { addressOf, linkTo } from '@/lib/portfolioLinks';

/** The visitor is in this portfolio: the page opens on it from now on, without the wheel. */
export async function remember(portfolio: Portfolio): Promise<void> {
  // Why not `document.cookie`: Safari forgets after a week what a page writes by itself, and the server has the rules.
  // Why keepalive: the visitor may leave at once.
  await fetch(linkTo(portfolio), { method: 'HEAD', keepalive: true }).catch(console.error);
}

/** A reload finds this portfolio, and the address says nothing of the wheel. */
export function reloadInto(portfolio: Portfolio) {
  const address = addressOf(portfolio, window.location.pathname, { isRemembered: keepsCookies() });
  window.history.replaceState(window.history.state, '', address);
}
