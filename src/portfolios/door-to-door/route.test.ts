import { describe, expect, it } from 'vitest';
import { BELL, DOORSTEP, STAIRS, STOREY, TURNING } from './plan';
import { spotAt } from './route';

const POSITIONS = Array.from({ length: 1001 }, (_, step) => step / 1000);
const CLIMB = POSITIONS.map((position) => spotAt(position));

describe('the way up the building', () => {
  it('stops in front of the door of each floor, within reach of the bell', () => {
    expect(spotAt(0)).toEqual({ ...DOORSTEP, y: 0 });
    expect(spotAt(3)).toEqual({ ...DOORSTEP, y: 3 * STOREY });
    expect(DOORSTEP.x).toBeGreaterThan(BELL.x);
  });

  it('turns back halfway, on the small landing between two flights', () => {
    const { x, y } = spotAt(0.5);

    expect(y).toBe(TURNING.height);
    expect(x).toBeGreaterThan(TURNING.left);
    expect(x).toBeLessThan(TURNING.right);
    expect(Math.max(...CLIMB.map((spot) => spot.x))).toBe(x);
  });

  it('takes the flight at the front, then comes back by the one behind', () => {
    const onTheStairs = (spot: { x: number }) => spot.x > STAIRS.left && spot.x < TURNING.left;
    const lanes = CLIMB.filter(onTheStairs).map(({ z }) => z);

    expect([...new Set(lanes)]).toEqual([STAIRS.frontLane, STAIRS.backLane]);
  });

  it('never goes down on the way up, nor jumps', () => {
    const rises = CLIMB.slice(1).map((spot, index) => spot.y - (CLIMB[index]?.y ?? 0));

    expect(Math.min(...rises)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...rises)).toBeLessThan(STOREY / STAIRS.steps / 4);
  });

  it('has a foot on each step before it is above it', () => {
    const rise = TURNING.height / STAIRS.steps;
    const tread = STAIRS.run / STAIRS.steps;
    const firstFlight = CLIMB.filter(({ x, z }) => z === STAIRS.frontLane && x > STAIRS.left && x < TURNING.left);

    for (const { x, y } of firstFlight) {
      expect(y).toBeGreaterThanOrEqual(rise * Math.ceil((x - STAIRS.left) / tread) - 0.001);
    }
  });
});
