import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sayAvailability } from './availability';

const WORDS = {
  later: { when: '{date}', text: 'I look for a job from {date}' },
  now: { when: 'Now', text: 'I am available now' },
};

const sayOn = (moment: string) => {
  vi.setSystemTime(moment);
  return sayAvailability(WORDS, { locale: 'en', availableFrom: '2031-03-01' });
};

describe('the availability of Rémy', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('is a date as long as the day has not come', () => {
    expect(sayOn('2031-02-12T12:00:00Z')).toEqual({
      when: 'March 1, 2031',
      text: 'I look for a job from March 1, 2031',
    });
  });

  it('is now once the day has come', () => {
    expect(sayOn('2031-03-01T12:00:00Z')).toEqual(WORDS.now);
    expect(sayOn('2032-01-15T12:00:00Z')).toEqual(WORDS.now);
  });

  it('changes at midnight in Paris', () => {
    expect(sayOn('2031-02-28T22:59:59Z').when).toBe('March 1, 2031');
    expect(sayOn('2031-02-28T23:00:00Z')).toEqual(WORDS.now);
  });
});
