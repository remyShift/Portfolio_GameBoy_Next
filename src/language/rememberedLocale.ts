import { LOCALE_COOKIE, routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';

/**
 * The server opens the next page in this language. Why from here: no page opens, and next-intl does the same with its
 * own links. The cookie goes with the session of the browser, like the one of the server.
 */
export function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; samesite=lax`;
}

export function localeIn(cookies: string): Locale | undefined {
  return routing.locales.find((locale) => cookies.split('; ').includes(`${LOCALE_COOKIE}=${locale}`));
}
