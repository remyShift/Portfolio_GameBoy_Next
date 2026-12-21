import { writeLongDate } from '@/lib/longDate';
import type { Locale } from '@/types/locale';

/** How a portfolio says it, where {date} stands for the day. */
interface Availability {
  /** A few words on a line of their own. */
  when: string;
  /** The start of a sentence. */
  text: string;
}

export interface AvailabilityWords {
  later: Availability;
  now: Availability;
}

interface AvailabilityOptions {
  locale: Locale;
  /** A day like 2027-01-01. */
  availableFrom: string;
}

/** When Rémy is available: from a day, then now once that day has come. */
export function sayAvailability(
  words: AvailabilityWords,
  { locale, availableFrom }: AvailabilityOptions,
): Availability {
  if (todayInParis() >= availableFrom) return words.now;

  const date = writeLongDate(locale, availableFrom);
  const { when, text } = words.later;
  return { when: when.replace('{date}', date), text: text.replace('{date}', date) };
}

/** A day like 2027-01-01, so that two of them compare as text. */
function todayInParis(): string {
  // Why: Swedish writes its dates that way.
  return new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Paris' }).format(new Date());
}
