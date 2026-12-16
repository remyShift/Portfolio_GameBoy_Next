import { describe, expect, it } from 'vitest';
import { writeLongDate } from './longDate';

describe('a date in a sentence', () => {
  it('is written in the words of each language', () => {
    expect(writeLongDate('fr', '2031-03-12')).toBe('12 mars 2031');
    expect(writeLongDate('en', '2031-03-12')).toBe('March 12, 2031');
  });

  it('says the first day of a month as French does', () => {
    expect(writeLongDate('fr', '2031-03-01')).toBe('1er mars 2031');
    expect(writeLongDate('fr', '2031-03-11')).toBe('11 mars 2031');
  });
});
