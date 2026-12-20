import type { Period } from '@/content/facts';
import type { Locale } from '@/types/locale';

/** The months of one or several periods, as they are said in a sentence. */
export function writePeriods(locale: Locale, periods: readonly Period[]): string {
  const months = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const written = periods.map(({ from, until = from }) => months.formatRange(new Date(from), new Date(until)));
  // Why: the dash of Intl is a long one, with or without spaces depending on the language.
  return new Intl.ListFormat(locale).format(written).replaceAll(/\s*–\s*/g, ' - ');
}
