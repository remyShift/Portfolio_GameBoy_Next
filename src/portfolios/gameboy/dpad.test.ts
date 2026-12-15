import { describe, expect, it } from 'vitest';
import { directionUnder } from './dpad';

describe('the direction under a thumb on the D-pad', () => {
  it.each([
    ['up', { x: 0.05, y: -0.4 }],
    ['down', { x: -0.1, y: 0.3 }],
    ['left', { x: -0.45, y: 0.15 }],
    ['right', { x: 0.25, y: -0.2 }],
  ] as const)('is %s on that arm, and in the corner next to it', (direction, thumb) => {
    expect(directionUnder(thumb)).toBe(direction);
  });

  it('is none in the very middle', () => {
    expect(directionUnder({ x: 0.02, y: -0.02 })).toBeNull();
  });

  it('stays the same when the thumb slides out of the D-pad', () => {
    expect(directionUnder({ x: 4, y: 1 })).toBe('right');
  });
});
