import { describe, expect, it } from 'vitest';
import { FLOORS } from './looks';
import { LANDING, STOREY, TURNING } from './plan';
import { spotAt } from './route';
import { isVolvicAwake, VOLVIC_BED } from './volvic';

const HIS_FLOOR = FLOORS.indexOf(VOLVIC_BED.floor);

describe('Volvic on his landing', () => {
  it('lies on the small landing over his floor, nearer the visitor than the character ever walks', () => {
    const climb = Array.from({ length: 101 }, (_, step) => spotAt(HIS_FLOOR + step / 100));
    const onHisLanding = climb.filter(({ y }) => y === HIS_FLOOR * STOREY + TURNING.height);

    expect(onHisLanding.length).toBeGreaterThan(0);
    expect(VOLVIC_BED.x).toBeGreaterThan(TURNING.left);
    expect(VOLVIC_BED.x).toBeLessThan(TURNING.right);
    expect(VOLVIC_BED.z).toBeGreaterThan(Math.max(...onHisLanding.map(({ z }) => z)));
    expect(VOLVIC_BED.z).toBeLessThan(LANDING.depth);
  });

  it('raises his head while the character crosses his landing', () => {
    expect(isVolvicAwake(HIS_FLOOR + 0.4)).toBe(true);
    expect(isVolvicAwake(HIS_FLOOR + 0.5)).toBe(true);
    expect(isVolvicAwake(HIS_FLOOR + 0.6)).toBe(true);
  });

  it('sleeps on while the character is still low on the first flight, or high on the second', () => {
    expect(isVolvicAwake(HIS_FLOOR + 0.2)).toBe(false);
    expect(isVolvicAwake(HIS_FLOOR + 0.8)).toBe(false);
  });

  it('sleeps while the character stands at a door, even the one under his landing', () => {
    expect(isVolvicAwake(HIS_FLOOR)).toBe(false);
    expect(isVolvicAwake(HIS_FLOOR + 1)).toBe(false);
  });

  it('does not hear the character on the stairs of another floor', () => {
    expect(isVolvicAwake(HIS_FLOOR - 0.5)).toBe(false);
    expect(isVolvicAwake(HIS_FLOOR + 1.5)).toBe(false);
  });
});
