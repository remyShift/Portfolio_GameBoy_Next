'use client';

import type { MouseEvent } from 'react';
import { otherLocaleThan } from '@/i18n/routing';
import { addressOf, type SitePage } from '@/lib/addresses';
import type { Locale } from '@/types/locale';
import { useLanguage, useLocale } from './useLanguage';

interface OtherLanguageLink {
  href: string;
  lang: Locale;
  onClick: (event: MouseEvent) => void;
}

/**
 * For a link to the same page in the other language: the words change in place. It is still a link, for who has no
 * JavaScript or opens it in another tab.
 */
export function useOtherLanguage(page: SitePage): OtherLanguageLink {
  const language = useLanguage();
  const otherLocale = otherLocaleThan(useLocale());

  return {
    href: addressOf(page, otherLocale),
    lang: otherLocale,
    onClick: (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      language.change();
    },
  };
}
