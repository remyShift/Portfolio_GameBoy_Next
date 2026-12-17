import { addressOf, pageAt } from '@/lib/addresses';
import type { Locale } from '@/types/locale';

/** The address of the page that the visitor is on, in this language. */
export function addressIn(
  locale: Locale,
  { pathname, search, hash }: Pick<Location, 'pathname' | 'search' | 'hash'>,
): string {
  return addressOf(pageAt(pathname) ?? 'wheel', locale) + search + hash;
}
