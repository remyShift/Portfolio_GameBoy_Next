import { describe, expect, it } from 'vitest';
import { type Charm, hangCharm, isCharmStill, swingCharm, type Hook, type Vector } from './charm';

const DOWN = { x: 0, y: -1, z: 0 };
const HOOK: Hook = { at: { x: 2, y: 3, z: 0 }, outwards: { x: 1, y: 0, z: 0 } };

// The side of a console that leans to the left: what hangs from it falls onto it.
const LEANING = { x: Math.cos(0.3), y: Math.sin(0.3), z: 0 };

const FRAME = 1 / 60;

/** The hook on a console that moves towards the player for a moment. */
function hookAfter(seconds: number): Hook {
  return { ...HOOK, at: { ...HOOK.at, z: Math.min(seconds, 0.2) * 5 } };
}

function swingFor(seconds: number, frame = FRAME): Charm[] {
  const swings: Charm[] = [hangCharm(HOOK)];
  for (let time = frame; time <= seconds; time += frame) {
    swings.push(swingCharm(swings.at(-1) ?? hangCharm(HOOK), hookAfter(time), frame));
  }
  return swings;
}

const dot = (one: Vector, other: Vector) => one.x * other.x + one.y * other.y + one.z * other.z;

describe('the charm', () => {
  it('hangs straight down from its hook', () => {
    expect(hangCharm(HOOK).direction).toEqual(DOWN);
  });

  it('lies against the side of a console that leans over it', () => {
    const { direction } = hangCharm({ ...HOOK, outwards: LEANING });

    expect(dot(direction, LEANING)).toBeCloseTo(0);
    expect(direction.y).toBeLessThan(-0.9);
  });

  it('stays behind when the console moves, then swings past its place', () => {
    const depths = swingFor(1).map(({ direction }) => direction.z);

    expect(Math.min(...depths)).toBeLessThan(-0.1);
    expect(Math.max(...depths)).toBeGreaterThan(0.1);
  });

  it('calms down until it hangs still', () => {
    const swings = swingFor(6);

    expect(swings.slice(1, 60).some(isCharmStill)).toBe(false);
    expect(isCharmStill(swings.at(-1) ?? hangCharm(HOOK))).toBe(true);
    expect(swings.at(-1)).toEqual(hangCharm(hookAfter(6)));
  });

  it('swings the same on a slow screen as on a fast one', () => {
    const { direction } = swingFor(0.5, 1 / 20).at(-1) ?? hangCharm(HOOK);
    const faster = swingFor(0.5, 1 / 120).at(-1) ?? hangCharm(HOOK);

    expect(direction.z).toBeCloseTo(faster.direction.z, 1);
  });

  it('never goes through the side of a console shaken in every direction', () => {
    const shaken = Array.from({ length: 300 }, (_, frame): Hook => {
      const angle = Math.sin(frame / 7) * 3;
      const outwards = { x: Math.cos(angle), y: 0, z: -Math.sin(angle) };
      return { at: { x: outwards.x * 3, y: 3 + Math.cos(frame / 5), z: outwards.z * 3 }, outwards };
    });
    let charm = hangCharm(HOOK);
    const depths = shaken.map((hook) => {
      charm = swingCharm(charm, hook, FRAME);
      return dot(charm.direction, hook.outwards);
    });

    expect(Math.min(...depths)).toBeGreaterThan(-0.001);
    expect(Math.max(...depths)).toBeGreaterThan(0.1);
  });

  it('hangs at its new place at once for who prefers less motion', () => {
    expect(swingCharm(hangCharm(HOOK), hookAfter(1), Infinity)).toEqual(hangCharm(hookAfter(1)));
  });

  it('keeps its swing through a frame that takes no time', () => {
    const swinging = swingFor(0.3).at(-1) ?? hangCharm(HOOK);

    expect(swingCharm(swinging, swinging.hook, 0)).toEqual(swinging);
  });
});
