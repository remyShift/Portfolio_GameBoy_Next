'use client';

import type { MouseEvent } from 'react';
import { otherLocaleThan } from '@/i18n/routing';
import type { Locale } from '@/types/locale';
import { linkIn } from './addresses';
import { useLanguage, useLocale } from './useLanguage';

interface OtherLanguageLink {
  href: string;
  lang: Locale;
  onClick: (event: MouseEvent) => void;
}

/**
 * For a link to the same page in the other language: the words change in place. It is still a link, for who has no
 * JavaScript or opens it in another tab. `search` is what that page would have to know.
 */
export function useOtherLanguage({ search }: { search: string }): OtherLanguageLink {
  const language = useLanguage();
  const otherLocale = otherLocaleThan(useLocale());

  return {
    href: linkIn(otherLocale, search),
    lang: otherLocale,
    onClick: (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      language.change();
    },
  };
}
