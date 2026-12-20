import { describe, expect, it } from 'vitest';
import { BOX_HEIGHT, PILE, restingHeightOf } from './pile';

describe('the pile', () => {
  it('holds one box for each project, the latest at the top', () => {
    expect(PILE).toEqual(['kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma']);
  });

  it('stands its first project on the floor', () => {
    expect(restingHeightOf('enigma')).toBe(0);
  });

  it('rests each box on the one below', () => {
    const heights = PILE.map(restingHeightOf);

    for (const [index, height] of heights.slice(0, -1).entries())
      expect(height).toBeCloseTo(heights[index + 1]! + BOX_HEIGHT);
  });
});
