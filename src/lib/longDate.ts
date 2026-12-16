import type { Locale } from '@/types/locale';

/** A day as it is written in a sentence, from one like 2027-01-01. */
export function writeLongDate(locale: Locale, date: string): string {
  const written = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  // Why: French says "1er janvier", which Intl does not know.
  return locale === 'fr' ? written.replace(/^1 /, '1er ') : written;
}
