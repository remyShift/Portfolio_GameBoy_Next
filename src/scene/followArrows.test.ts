import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { followArrows, type Steering } from './followArrows';

describe('following the arrow keys', () => {
  let steering: Steering = 0;
  let stopFollowing: () => void;

  beforeEach(() => {
    steering = 0;
    stopFollowing = followArrows((next) => {
      steering = next;
    });
  });

  afterEach(() => stopFollowing());

  const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  const release = (key: string) => window.dispatchEvent(new KeyboardEvent('keyup', { key }));

  it('steers for as long as an arrow is down', () => {
    press('ArrowRight');
    expect(steering).toBe(1);

    release('ArrowRight');
    expect(steering).toBe(0);
  });

  it('steers with the arrow still down when the other one is released', () => {
    press('ArrowRight');
    press('ArrowLeft');
    release('ArrowRight');

    expect(steering).toBe(-1);
  });

  it('goes back to the first arrow when the last one is released', () => {
    press('ArrowRight');
    press('ArrowLeft');
    release('ArrowLeft');

    expect(steering).toBe(1);
  });

  it('lets go with the Command key, under which a Mac never tells that an arrow is released', () => {
    press('ArrowRight');
    release('Meta');

    expect(steering).toBe(0);
  });
});
