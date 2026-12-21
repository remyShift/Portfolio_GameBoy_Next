import { addressIn } from './addresses';
import type { Language } from './language';
import { localeIn, rememberLocale } from './rememberedLocale';

/** Keeps what is around the words of the page in the language of the visitor. Returns what stops. */
export function followLanguage(language: Language): () => void {
  const listening = new AbortController();
  const stopFollowing = language.locale.subscribe(() => showIn(language));
  // Why: the back button shows the page as it was left, or as the browser had kept it, before the visitor chose another
  // language on the next one.
  if (isOpenedByTheBackButton()) speakRememberedLocale(language);
  // Why not only the server: Vercel answers that a page has not changed without the cookie.
  else rememberLocale(language.locale.get());
  window.addEventListener('pageshow', ({ persisted }) => persisted && speakRememberedLocale(language), {
    signal: listening.signal,
  });

  return () => {
    stopFollowing();
    listening.abort();
  };
}

function showIn({ locale: { get } }: Language) {
  document.documentElement.lang = get();
  rememberLocale(get());
  // Why the state of Next.js: without it, its router takes the address for another page and draws this one again.
  window.history.replaceState(window.history.state, '', addressIn(get(), window.location));
}

function isOpenedByTheBackButton(): boolean {
  return performance.getEntriesByType('navigation').some((entry) => 'type' in entry && entry.type === 'back_forward');
}

function speakRememberedLocale(language: Language) {
  const remembered = localeIn(document.cookie);
  if (remembered) language.speak(remembered);
}
