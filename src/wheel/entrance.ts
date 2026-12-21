import { addressOf } from '@/lib/addresses';
import { store } from '@/lib/browserStorage';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import type { Locale } from '@/types/locale';
import type { WayIn } from './draw';
import { showInstead } from './followHistory';

/** The portfolio was under the wheel: the page takes its address without opening another one. */
export function enterInPlace(portfolio: PortfolioOnTheWheel, { locale, way }: { locale: Locale; way: WayIn }) {
  showInstead(portfolio);
  // Why without the state of Next.js: its router then learns the address. Otherwise it writes the former one again when the
  // portfolio wakes, on a page that the browser had kept.
  const address = addressInto(portfolio, locale);
  if (way === 'through the wheel') window.history.pushState(null, '', address);
  else window.history.replaceState(null, '', address);
}

/** Where the last image of the wheel waits for the next page. */
export const VIEW_KEY = 'wheel-view';

/** Goes to the page of another portfolio, which starts with `view`: what the visitor was looking at. */
export function enterAnotherPage(portfolio: PortfolioOnTheWheel, { locale, view }: { locale: Locale; view: string }) {
  showInstead(portfolio);
  store('sessionStorage', VIEW_KEY, view);
  window.location.assign(addressInto(portfolio, locale));
}

/** It keeps what the link to the site said, such as its source. */
function addressInto(portfolio: PortfolioOnTheWheel, locale: Locale): string {
  return addressOf(portfolio, locale) + window.location.search;
}
