import { LANDING, TURNING } from '@/portfolios/door-to-door/plan';
import { PAPER } from '../drawing/marks';
import { hatch, outlineOf, type Rectangle, type Sketch, THICK } from './sketch';
import { SLAB } from './storey';

const FRONTAGE = { left: LANDING.left - 44, right: TURNING.right + 44 };
const WELL_FLOOR: Rectangle = { left: LANDING.right, right: TURNING.right, bottom: -SLAB, top: 0 };
const STREET: Rectangle = { left: -2600, right: 3300, bottom: -SLAB - 60, top: -SLAB };
const ROOF: Rectangle = { left: FRONTAGE.left - 40, right: FRONTAGE.right + 40, bottom: -SLAB, top: 24 };

/** What is under the ground floor, with the street it stands on. */
export const GROUND: Sketch = {
  solids: [{ outline: outlineOf(WELL_FLOOR), near: LANDING.depth, far: 0, paint: PAPER, line: THICK }],
  strokes: [
    ...hatch(WELL_FLOOR, LANDING.depth + 1),
    { from: [STREET.left, STREET.top, LANDING.depth], to: [STREET.right, STREET.top, LANDING.depth], line: 9 },
    ...hatch(STREET, LANDING.depth),
  ],
};

/** What is over the last floor. */
export const ROOFTOP: Sketch = {
  solids: [{ outline: outlineOf(ROOF), near: LANDING.depth + 24, far: -20, paint: PAPER, line: THICK }],
  strokes: hatch(ROOF, LANDING.depth + 25),
};
