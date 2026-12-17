'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Locale } from '@/types/locale';
import { followLanguage } from './followLanguage';
import { createLanguage } from './language';
import { LanguageContext } from './useLanguage';

interface LanguageProviderProps {
  /** The one that the server writes the page in. */
  locale: Locale;
  children: ReactNode;
}

/** Around every page: what is read there can change its language without opening another one. */
export default function LanguageProvider({ locale, children }: LanguageProviderProps) {
  // Why an object that never changes: React would write again the words of a portfolio that sleeps under the wheel.
  const [language] = useState(() => createLanguage(locale));
  useEffect(() => followLanguage(language), [language]);

  return <LanguageContext value={language}>{children}</LanguageContext>;
}
