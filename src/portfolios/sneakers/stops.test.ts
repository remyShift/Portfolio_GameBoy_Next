import { describe, expect, it } from 'vitest';
import { STOPS } from './stops';

describe('the stops of the visit', () => {
  it('go from the top of the pile down each box, then to the gauge and to the empty box', () => {
    expect(STOPS).toEqual(['top', 'kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma', 'gauge', 'empty-box']);
  });
});
