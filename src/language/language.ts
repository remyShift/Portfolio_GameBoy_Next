import { otherLocaleThan } from '@/i18n/routing';
import { createObservable, type Observed } from '@/scene/observable';
import type { Locale } from '@/types/locale';

/** What the visitor reads the page in. It changes in place: the page holds the words of every language (ADR 0010). */
export interface Language {
  locale: Observed<Locale>;
  /** The one that the server wrote the page in, which its HTML stays in until React takes it over. */
  pageLocale: Locale;
  speak: (locale: Locale) => void;
  /** To the other one: the site has two. */
  change: () => void;
}

export function createLanguage(pageLocale: Locale): Language {
  const locale = createObservable(pageLocale);
  return {
    locale,
    pageLocale,
    speak: locale.set,
    change: () => locale.set(otherLocaleThan(locale.get())),
  };
}
