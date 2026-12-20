import { describe, expect, it } from 'vitest';
import { drawPortfolio, ON_THE_WHEEL, PORTFOLIOS, portfolioNamed } from './portfolioChoice';

const CHANCES = [0, 0.3, 0.5, 0.7, 0.999];

describe('a draw', () => {
  it('never gives the portfolio that the visitor has just had', () => {
    for (const left of PORTFOLIOS) {
      expect(CHANCES.map((chance) => drawPortfolio(chance, left))).not.toContain(left);
    }
  });

  it('only gives the portfolios of the wheel, never the pile of sneakers that is not on it yet', () => {
    for (const left of [undefined, ...PORTFOLIOS]) {
      for (const chance of CHANCES) expect(ON_THE_WHEEL).toContain(drawPortfolio(chance, left));
    }
    expect(ON_THE_WHEEL).not.toContain('sneakers');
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
