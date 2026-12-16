import { describe, expect, it } from 'vitest';
import { type Spin, SPIN_SECONDS, spinAt } from './spin';

const PRESSED: Spin = { from: 0, to: 1.8, isThrown: false };
const THROWN: Spin = { from: 0, to: 1.8, isThrown: true };

describe.each([
  { launch: 'a press', spin: PRESSED },
  { launch: 'the throw of a finger', spin: THROWN },
])('a spin launched by $launch', ({ spin }) => {
  it('goes from where the wheel is to where it stops', () => {
    const fromElsewhere = { ...spin, from: 2.3, to: 4 };

    expect(spinAt(0, fromElsewhere)).toBe(2.3);
    expect(spinAt(SPIN_SECONDS, fromElsewhere)).toBe(4);
    expect(spinAt(SPIN_SECONDS + 1, fromElsewhere)).toBe(4);
  });

  it('only slows down once launched, until it stops', () => {
    const steps = distancesPerTenth(spin);

    const fastest = steps.indexOf(Math.max(...steps));
    const afterTheLaunch = steps.slice(fastest);

    expect(fastest).toBeLessThan(3);
    expect(steps.every((step) => step > 0)).toBe(true);
    expect(afterTheLaunch).toEqual(afterTheLaunch.toSorted((one, other) => other - one));
  });

  it('is almost still at the end, for the visitor to see it stop', () => {
    const betweenTwoPegs = 1 / 24;

    expect(distancesPerTenth(spin).at(-1)).toBeLessThan(betweenTwoPegs);
  });

  it('is the same the other way round', () => {
    const otherWay = { ...spin, to: -spin.to };

    expect(spinAt(0.4, otherWay)).toBeCloseTo(-spinAt(0.4, spin));
  });
});

describe('the launch', () => {
  it('speeds up from nothing after a press, and goes on at full speed when a finger already turns the wheel', () => {
    const [firstStepPressed = 0] = distancesPerTenth(PRESSED);
    const [firstStepThrown = 0] = distancesPerTenth(THROWN);

    expect(firstStepThrown).toBeGreaterThan(2 * firstStepPressed);
  });
});

/** How far it turns in each tenth of the spin. */
function distancesPerTenth(spin: Spin): number[] {
  const turned = Array.from({ length: 11 }, (_, tenth) => spinAt((tenth / 10) * SPIN_SECONDS, spin));
  return turned.slice(1).map((turns, tenth) => turns - (turned[tenth] ?? 0));
}
