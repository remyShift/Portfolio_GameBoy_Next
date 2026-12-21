import { describe, expect, it } from 'vitest';
import { drawPortfolio, ON_THE_WHEEL, PORTFOLIOS, portfolioNamed } from './portfolioChoice';

const CHANCES = [0, 0.3, 0.5, 0.7, 0.999];

describe('a draw', () => {
  it('gives each of the three portfolios of the wheel the same chance', () => {
    expect([0, 0.2, 0.34, 0.5, 0.67, 0.9].map((chance) => drawPortfolio(chance))).toEqual([
      'gameboy',
      'gameboy',
      'door-to-door',
      'door-to-door',
      'sneakers',
      'sneakers',
    ]);
  });

  it.each(ON_THE_WHEEL)('never gives %s again, though two others are left', (left) => {
    const draws = CHANCES.map((chance) => drawPortfolio(chance, left));

    expect(draws).not.toContain(left);
    expect(new Set(draws)).toEqual(new Set(ON_THE_WHEEL.filter((portfolio) => portfolio !== left)));
  });
});

describe('the portfolio that a link names', () => {
  it.each(PORTFOLIOS)('is %s', (name) => {
    expect(portfolioNamed(name)).toBe(name);
  });

  it.each(['', 'village', 'Door-To-Door', 'constructor', null, undefined])('is none of them for "%s"', (name) => {
    expect(portfolioNamed(name)).toBeUndefined();
  });
});
