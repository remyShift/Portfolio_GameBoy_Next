import { describe, expect, it } from 'vitest';
import { openingFor } from './arrival';

const A_VISITOR = { canBeRemembered: true, isAskedFor: false, prefersLessMotion: false, waited: 0.5 };

describe('what a first visit opens with', () => {
  it('is the wheel', () => {
    expect(openingFor(A_VISITOR)).toBe('wheel');
  });

  it('is the portfolio at once for who asked for less motion', () => {
    expect(openingFor({ ...A_VISITOR, prefersLessMotion: true })).toBe('portfolio');
  });

  it('is the portfolio at once when the page took too long to come', () => {
    expect(openingFor({ ...A_VISITOR, waited: 20 })).toBe('portfolio');
  });

  it.each([{ prefersLessMotion: false }, { prefersLessMotion: true }])(
    'is always the same portfolio when the browser refuses cookies: each visit would draw another ($prefersLessMotion)',
    ({ prefersLessMotion }) => {
      expect(openingFor({ ...A_VISITOR, canBeRemembered: false, prefersLessMotion })).toBe('first portfolio');
    },
  );

  it('is the wheel for who asked for it, even when the browser refuses cookies', () => {
    expect(openingFor({ ...A_VISITOR, canBeRemembered: false, isAskedFor: true })).toBe('wheel');
  });

  it('is the portfolio that was drawn for who asked for the wheel without cookies nor motion', () => {
    const visitor = { ...A_VISITOR, canBeRemembered: false, isAskedFor: true, prefersLessMotion: true };

    expect(openingFor(visitor)).toBe('portfolio');
  });
});
