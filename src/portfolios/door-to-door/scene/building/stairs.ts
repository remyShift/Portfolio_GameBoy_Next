import type { Point } from '@/portfolios/door-to-door/paper/outline';
import { LANDING, STAIRS, TURNING } from '@/portfolios/door-to-door/plan';
import { PAPER } from '../drawing/marks';
import { hatch, outlineOf, type Sketch, type Solid, type Stroke, THICK, THIN } from './sketch';

const TREAD = STAIRS.run / STAIRS.steps;
const RISE = TURNING.height / STAIRS.steps;
// How thick the flight is under its steps.
const UNDERSIDE = 62;
const RAIL_HEIGHT = 185;
const STEPS_BETWEEN_POSTS = 2;
const TURNING_SLAB = { left: TURNING.left, right: TURNING.right, bottom: TURNING.height - 40, top: TURNING.height };

interface Flight {
  /** Where its first step starts, and which way it goes up. */
  foot: Point;
  direction: 1 | -1;
  lane: number;
}

const FIRST_FLIGHT: Flight = { foot: { x: STAIRS.left, y: 0 }, direction: 1, lane: STAIRS.frontLane };
const SECOND_FLIGHT: Flight = {
  foot: { x: TURNING.left, y: TURNING.height },
  direction: -1,
  lane: STAIRS.backLane,
};

/** The two flights that go up from a floor, and the small landing between them. */
export const STAIRCASE: Sketch = {
  solids: [
    solidOf(SECOND_FLIGHT),
    { outline: outlineOf(TURNING_SLAB), near: LANDING.depth, far: 0, paint: PAPER, line: THICK },
    solidOf(FIRST_FLIGHT),
  ],
  strokes: [...railOf(SECOND_FLIGHT), ...hatch(TURNING_SLAB, LANDING.depth + 1), ...railOf(FIRST_FLIGHT)],
};

function solidOf({ foot, direction, lane }: Flight): Solid {
  const at = (steps: number, rises: number, drop = 0): Point => ({
    x: foot.x + direction * steps * TREAD,
    y: foot.y + rises * RISE - drop,
  });
  const steps = Array.from({ length: STAIRS.steps }, (_, step) => [at(step, step), at(step, step + 1)]).flat();
  return {
    outline: [...steps, at(STAIRS.steps, STAIRS.steps), at(STAIRS.steps, STAIRS.steps, UNDERSIDE), at(1, 0)],
    near: lane + STAIRS.width / 2,
    far: lane - STAIRS.width / 2,
    paint: PAPER,
    line: THIN,
  };
}

/** Along the side of the flight that faces the visitor. */
function railOf({ foot, direction, lane }: Flight): Stroke[] {
  const z = lane + STAIRS.width / 2 - 8;
  const postAt = (step: number): Stroke => {
    const x = foot.x + direction * (step + 0.5) * TREAD;
    const y = foot.y + (step + 1) * RISE;
    return { from: [x, y, z], to: [x, y + RAIL_HEIGHT, z], line: THIN };
  };
  const posts = Array.from({ length: STAIRS.steps / STEPS_BETWEEN_POSTS }, (_, post) =>
    postAt(post * STEPS_BETWEEN_POSTS),
  );
  const last = postAt(STAIRS.steps - 1);
  const [first] = posts;
  return first ? [...posts, last, { from: first.to, to: last.to, line: 11 }] : [];
}
