import { store } from '@/lib/browserStorage';
import type { Portfolio } from '@/lib/portfolioChoice';
import { linkTo } from '@/lib/portfolioLinks';

/** Where the last image of the wheel waits for the next page. */
export const VIEW_KEY = 'wheel-view';

/** Goes to the page of this portfolio, which starts with what the visitor was looking at. */
export function leaveFor(portfolio: Portfolio, view: string) {
  store('sessionStorage', VIEW_KEY, view);
  window.location.replace(linkTo(portfolio));
}
