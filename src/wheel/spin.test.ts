import { describe, expect, it } from 'vitest';
import { FASTEST, LONGEST_SPIN, PRESS, SHORTEST_SPIN, SLOWEST, type Spin, spinAt, spinFor } from './spin';

const CHANCES = [0, 0.25, 0.5, 0.75, 0.999];
const WILD = 40;

describe('how long a launch makes the wheel spin', () => {
  it.each([SLOWEST, 1, FASTEST, WILD])('stays between two limits, even thrown at %s turns a second', (speed) => {
    const durations = CHANCES.map((chance) => spinFor({ speed, isThrown: true }, chance).seconds);

    expect(Math.min(...durations)).toBeGreaterThanOrEqual(SHORTEST_SPIN);
    expect(Math.max(...durations)).toBeLessThanOrEqual(LONGEST_SPIN);
  });

  it('is never quite the same twice, even for the same launch', () => {
    const durations = CHANCES.map((chance) => spinFor(PRESS, chance).seconds);

    expect(new Set(durations).size).toBe(CHANCES.length);
  });

  it('is longer for a stronger throw', () => {
    const [weak, strong] = [1, 3].map((speed) => spinFor({ speed, isThrown: true }, 0.5).seconds);

    expect(strong).toBeGreaterThan(weak!);
  });
});

describe('how far a launch makes the wheel turn', () => {
  it('is further for a stronger throw, up to what the eye can follow', () => {
    const turns = [SLOWEST, 1, 2, FASTEST].map((speed) => spinFor({ speed, isThrown: true }, 0.5).turns);

    expect(turns).toEqual(turns.toSorted((one, other) => one - other));
    expect(spinFor({ speed: WILD, isThrown: true }, 0.5).turns).toBe(turns.at(-1));
  });

  it('goes the way of the throw', () => {
    const clockwise = spinFor({ speed: 2, isThrown: true }, 0.5);
    const anticlockwise = spinFor({ speed: -2, isThrown: true }, 0.5);

    expect(clockwise.turns).toBeGreaterThan(0);
    expect(anticlockwise).toEqual({ ...clockwise, turns: -clockwise.turns });
  });
});

const PRESSED: Spin = { turns: 1.8, seconds: 2.4, isThrown: false };
const THROWN: Spin = { ...PRESSED, isThrown: true };

describe.each([
  { launch: 'a press', spin: PRESSED },
  { launch: 'the throw of a finger', spin: THROWN },
])('a spin launched by $launch', ({ spin }) => {
  it('turns as far as it has to, then stays there', () => {
    expect(spinAt(0, spin)).toBe(0);
    expect(spinAt(spin.seconds, spin)).toBe(spin.turns);
    expect(spinAt(spin.seconds + 1, spin)).toBe(spin.turns);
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
    expect(spinAt(0.4, { ...spin, turns: -spin.turns })).toBeCloseTo(-spinAt(0.4, spin));
  });
});

describe('the launch', () => {
  it('goes on at the speed of the finger that throws it', () => {
    const speed = 2;
    const spin = spinFor({ speed, isThrown: true }, 0.5);

    expect(spinAt(0.01, spin) / 0.01).toBeCloseTo(speed, 1);
  });

  it('speeds up from nothing after a press', () => {
    const [firstStepPressed = 0] = distancesPerTenth(PRESSED);
    const [firstStepThrown = 0] = distancesPerTenth(THROWN);

    expect(firstStepThrown).toBeGreaterThan(2 * firstStepPressed);
  });
});

/** How far it turns in each tenth of the spin. */
function distancesPerTenth(spin: Spin): number[] {
  const turned = Array.from({ length: 11 }, (_, tenth) => spinAt((tenth / 10) * spin.seconds, spin));
  return turned.slice(1).map((turns, tenth) => turns - (turned[tenth] ?? 0));
}
