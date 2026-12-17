import { addressIn } from './addresses';
import { localeIn } from './rememberedLocale';

/** Asks the server for the page of this address again, from its top and in the last language that the visitor chose. */
export function openAgain() {
  const locale = localeIn(document.cookie);
  if (locale) window.history.replaceState(window.history.state, '', addressIn(locale, window.location));
  // Why: the browser would open it as far down as the visitor was in the page before, where the wheel is out of sight.
  window.scrollTo({ top: 0, behavior: 'instant' });
  window.location.reload();
}
