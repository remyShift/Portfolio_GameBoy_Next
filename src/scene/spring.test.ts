import { describe, expect, it } from 'vitest';
import { type Moving, springAfter } from './spring';

const FRAME = 1 / 60;
const STIFFNESS = 6;

function positionsFrom(start: Moving, target: number, frames = 240): Moving[] {
  return Array.from({ length: frames }).reduce<Moving[]>(
    (moves) => [...moves, springAfter(moves.at(-1) ?? start, { target, stiffness: STIFFNESS }, FRAME)],
    [start],
  );
}

describe('something held by a spring', () => {
  it('starts gently, arrives gently, and stops exactly there', () => {
    const moves = positionsFrom({ position: 0, speed: 0 }, 1);
    const steps = moves.slice(1).map(({ position }, frame) => position - (moves[frame]?.position ?? 0));
    const fastest = steps.indexOf(Math.max(...steps));

    expect(fastest).toBeGreaterThan(3);
    expect(steps[0]).toBeLessThan((steps[fastest] ?? 0) / 2);
    expect(moves.at(-1)).toEqual({ position: 1, speed: 0 });
  });

  it('never swings past its target when it starts at rest', () => {
    expect(positionsFrom({ position: 0, speed: 0 }, 1).every(({ position }) => position <= 1)).toBe(true);
  });

  it('keeps its momentum when it is thrown away from its target, then comes back', () => {
    const moves = positionsFrom({ position: 0.5, speed: 4 }, 0);

    expect(Math.max(...moves.map(({ position }) => position))).toBeGreaterThan(0.6);
    expect(moves.at(-1)).toEqual({ position: 0, speed: 0 });
  });

  it('goes through the same place whatever the rhythm of the frames', () => {
    const inOneFrame = springAfter({ position: 1, speed: 0 }, { target: 0, stiffness: STIFFNESS }, 0.2);
    const inTwoFrames = [0.1, 0.1].reduce<Moving>(
      (moving, elapsed) => springAfter(moving, { target: 0, stiffness: STIFFNESS }, elapsed),
      { position: 1, speed: 0 },
    );

    expect(inTwoFrames.position).toBeCloseTo(inOneFrame.position);
  });

  it('is there at once when there is all the time in the world', () => {
    expect(springAfter({ position: 1, speed: 3 }, { target: 0, stiffness: STIFFNESS }, Infinity)).toEqual({
      position: 0,
      speed: 0,
    });
  });
});
