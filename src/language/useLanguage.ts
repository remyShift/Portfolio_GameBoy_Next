'use client';

import { createContext, use, useSyncExternalStore } from 'react';
import type { Locale } from '@/types/locale';
import type { Translated } from './inEveryLanguage';
import type { Language } from './language';

export const LanguageContext = createContext<Language | null>(null);

export function useLanguage(): Language {
  const language = use(LanguageContext);
  if (!language) throw new Error('No LanguageProvider around this page');
  return language;
}

/** The language that the visitor reads, and the component drawn again when it changes. */
export function useLocale(): Locale {
  const { locale, pageLocale } = useLanguage();
  // Why the one of the page: React takes over the HTML that the server wrote, which may be long after a change.
  return useSyncExternalStore(locale.subscribe, locale.get, () => pageLocale);
}

export function useWords<Words>(words: Translated<Words>): Words {
  return words[useLocale()];
}
