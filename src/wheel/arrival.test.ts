import { describe, expect, it } from 'vitest';
import { openingFor } from './arrival';

const A_VISITOR = { prefersLessMotion: false, waited: 0.5 };

describe('what the home page opens with', () => {
  it('is the wheel', () => {
    expect(openingFor(A_VISITOR)).toBe('wheel');
  });

  it('is the portfolio at once for who asked for less motion', () => {
    expect(openingFor({ ...A_VISITOR, prefersLessMotion: true })).toBe('portfolio');
  });

  it('is the portfolio at once when the page took too long to come', () => {
    expect(openingFor({ ...A_VISITOR, waited: 20 })).toBe('portfolio');
  });
});
