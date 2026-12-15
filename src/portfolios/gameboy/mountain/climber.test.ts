import { describe, expect, it } from 'vitest';
import { type Climber, climberAfter, climberAt, hasReached } from './climber';
import type { Place } from './trail';

const FRAME = 1 / 60;

function secondsToReach(place: Place, from: Climber): number {
  let climber = from;
  let seconds = 0;
  while (!hasReached(climber, place) && seconds < 10) {
    climber = climberAfter(climber, place, FRAME);
    seconds += FRAME;
  }
  return seconds;
}

describe('the climber', () => {
  it('stays in place when there is nowhere else to go', () => {
    const climber = climberAt('camp');

    expect(climberAfter(climber, 'camp', FRAME)).toBe(climber);
    expect(hasReached(climber, 'camp')).toBe(true);
  });

  it('is on the way before reaching the next step', () => {
    const onTheWay = climberAfter(climberAt('talk'), 'e-commerce', 0.1);

    expect(hasReached(onTheWay, 'e-commerce')).toBe(false);
    expect(onTheWay.along).toBeGreaterThan(climberAt('talk').along);
    expect(onTheWay.along).toBeLessThan(climberAt('e-commerce').along);
  });

  it('reaches the next step in about half a second', () => {
    const seconds = secondsToReach('e-commerce', climberAt('talk'));

    expect(seconds).toBeGreaterThan(0.25);
    expect(seconds).toBeLessThan(0.6);
  });

  it('crosses the whole mountain without making the visitor wait', () => {
    expect(secondsToReach('maximo', climberAt('summit'))).toBeLessThan(2);
  });

  it('comes back to the camp before leaving the tent by the trail', () => {
    const leaving = climberAfter(climberAt('tent'), 'talk', FRAME);

    expect(leaving.along).toBe(climberAt('camp').along);
    expect(leaving.aside).toBeGreaterThan(climberAt('tent').aside);
  });

  it('goes to the tent through the camp', () => {
    expect(climberAfter(climberAt('talk'), 'tent', FRAME).aside).toBe(0);
    expect(secondsToReach('tent', climberAt('talk'))).toBeLessThan(1);
  });

  it('is there at once for a visitor who asked for less motion', () => {
    expect(climberAfter(climberAt('tent'), 'maximo', Infinity)).toEqual(climberAt('maximo'));
    expect(climberAfter(climberAt('maximo'), 'radio', Infinity)).toEqual(climberAt('radio'));
  });
});
