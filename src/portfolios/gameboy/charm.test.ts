import { describe, expect, it } from 'vitest';
import { type Charm, hangCharm, type Hook, isCharmStill, LINK_LENGTH, linksOf, swingCharm, type Vector } from './charm';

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
  for (let count = 1; count <= Math.round(seconds / frame); count += 1) {
    swings.push(swingCharm(swings.at(-1) ?? hangCharm(HOOK), hookAfter(count * frame), frame));
  }
  return swings;
}

/** The hook of a console shaken in every direction. */
const SHAKEN = Array.from({ length: 300 }, (_, frame): Hook => {
  const angle = Math.sin(frame / 7) * 3;
  const outwards = { x: Math.cos(angle), y: 0, z: -Math.sin(angle) };
  return { at: { x: outwards.x * 3, y: 3 + Math.cos(frame / 5), z: outwards.z * 3 }, outwards };
});

const shake = () =>
  SHAKEN.reduce<Charm[]>(
    (swings, hook) => [...swings, swingCharm(swings.at(-1) ?? hangCharm(hook), hook, FRAME)],
    [hangCharm(SHAKEN[0] ?? HOOK)],
  );

const dot = (one: Vector, other: Vector) => one.x * other.x + one.y * other.y + one.z * other.z;
const minus = (one: Vector, other: Vector) => ({ x: one.x - other.x, y: one.y - other.y, z: one.z - other.z });
const distance = (one: Vector, other: Vector) => Math.hypot(one.x - other.x, one.y - other.y, one.z - other.z);
/** How far in front of its hook the end of the chain is. */
const depthOf = ({ joints, hook }: Charm) => (joints.at(-1)?.at.z ?? NaN) - hook.at.z;

/** How far from straight the chain is: 0 when all its links point the same way. */
function bendOf(charm: Charm): number {
  const links = linksOf(charm);
  const [first] = links;
  return first ? Math.max(...links.map((link) => distance(link, first))) : NaN;
}

describe('the charm', () => {
  it('hangs straight down from its hook', () => {
    for (const link of linksOf(hangCharm(HOOK))) {
      expect(distance(link, DOWN)).toBeCloseTo(0);
    }
  });

  it('lies against the side of a console that leans over it', () => {
    for (const link of linksOf(hangCharm({ ...HOOK, outwards: LEANING }))) {
      expect(dot(link, LEANING)).toBeCloseTo(0);
      expect(link.y).toBeLessThan(-0.9);
    }
  });

  it('stays behind when the console moves, then swings past its place', () => {
    const depths = swingFor(1).map(depthOf);

    expect(Math.min(...depths)).toBeLessThan(-0.15);
    expect(Math.max(...depths)).toBeGreaterThan(0.08);
  });

  it('bends as it swings: the top of the chain moves first, its end follows', () => {
    const swings = swingFor(1);
    const pulled = linksOf(swings[4] ?? hangCharm(HOOK));

    expect(Math.max(...swings.map(bendOf))).toBeGreaterThan(0.25);
    expect(pulled.at(0)?.z).toBeLessThan((pulled.at(-1)?.z ?? NaN) - 0.1);
  });

  it('never gets longer, however it is shaken', () => {
    const lengths = shake().flatMap(({ hook, joints }) =>
      joints.map(({ at }, index) => distance(at, joints[index - 1]?.at ?? hook.at)),
    );

    expect(Math.max(...lengths)).toBeLessThan(LINK_LENGTH * 1.05);
    expect(Math.min(...lengths)).toBeGreaterThan(LINK_LENGTH * 0.95);
  });

  it('calms down until it hangs still', () => {
    const swings = swingFor(6);

    expect(swings.slice(1, 60).some(isCharmStill)).toBe(false);
    expect(isCharmStill(swings.at(-1) ?? hangCharm(HOOK))).toBe(true);
    expect(swings.at(-1)).toEqual(hangCharm(hookAfter(6)));
  });

  it('swings the same on a slow screen as on a fast one', () => {
    const slow = swingFor(0.5, 1 / 20).at(-1) ?? hangCharm(HOOK);
    const fast = swingFor(0.5, 1 / 120).at(-1) ?? hangCharm(HOOK);

    expect(depthOf(slow)).toBeCloseTo(depthOf(fast), 2);
  });

  it('never goes through the side of a console shaken in every direction', () => {
    const depths = shake().flatMap(({ hook, joints }) =>
      joints.map(({ at }) => dot(minus(at, hook.at), hook.outwards)),
    );

    expect(Math.min(...depths)).toBeGreaterThan(-0.02);
    expect(Math.max(...depths)).toBeGreaterThan(0.2);
  });

  it('hangs at its new place at once for who prefers less motion', () => {
    expect(swingCharm(hangCharm(HOOK), hookAfter(1), Infinity)).toEqual(hangCharm(hookAfter(1)));
  });

  it('keeps its swing through a frame that takes no time', () => {
    const swinging = swingFor(0.3).at(-1) ?? hangCharm(HOOK);

    expect(swingCharm(swinging, swinging.hook, 0)).toEqual(swinging);
  });
});
