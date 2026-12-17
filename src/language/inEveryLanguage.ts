import { routing } from '@/i18n/routing';
import type { Locale } from '@/types/locale';

/** The same words in every language of the site. */
export type Translated<Words> = Record<Locale, Words>;

/** What a page hands over to the browser, for its language to change there (ADR 0010). */
export async function inEveryLanguage<Words>(wordsIn: (locale: Locale) => Promise<Words>): Promise<Translated<Words>> {
  const translations = await Promise.all(routing.locales.map(async (locale) => [locale, await wordsIn(locale)]));
  // Why: Object.fromEntries() forgets which keys it was given, and every language is there.
  return Object.fromEntries(translations) as Translated<Words>;
}
