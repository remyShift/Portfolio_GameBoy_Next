import { describe, expect, it } from 'vitest';
import { drawPortfolio, PORTFOLIOS, portfolioNamed } from './portfolioChoice';

describe('a draw', () => {
  it('never gives the portfolio that the visitor has just had', () => {
    const chances = [0, 0.3, 0.5, 0.7, 0.999];

    for (const left of PORTFOLIOS) {
      expect(chances.map((chance) => drawPortfolio(chance, left))).not.toContain(left);
    }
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
