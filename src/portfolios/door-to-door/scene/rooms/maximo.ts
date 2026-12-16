import { type Rectangle, type Sketch, type Solid, type Stroke, THICK, THIN } from '../building/sketch';
import { ACCENT, INK, PAPER, type Tint } from '../drawing/marks';
import { CLIENT_IN_BATHROBE, COLD_AIR } from '../drawing/neighbours';
import type { Decor } from './decor';
import { block, type Depth, snowflake } from './shapes';

const FREEZER = { left: -158, right: 60, height: 520 };
const DEPTH: Depth = [-185, -320];
const SIDE = 16;
const SHELVES = [52, 168, 284, 400];
const INSIDE = { left: FREEZER.left + SIDE, right: FREEZER.right - SIDE };

const BACK = block({ ...INSIDE, bottom: 0, top: FREEZER.height }, [-312, -320], { paint: PAPER });
const SIDES: Rectangle[] = [
  { left: FREEZER.left, right: INSIDE.left, bottom: 0, top: FREEZER.height },
  { left: INSIDE.right, right: FREEZER.right, bottom: 0, top: FREEZER.height },
  { left: FREEZER.left, right: FREEZER.right, bottom: FREEZER.height - SIDE, top: FREEZER.height },
  ...SHELVES.map((shelf) => ({ ...INSIDE, bottom: shelf - 9, top: shelf })),
];
/** Open towards the visitor, on the side where its inner face is seen. */
const DOOR: Rectangle = { left: FREEZER.left - 18, right: FREEZER.left - 2, bottom: 8, top: FREEZER.height };

interface FrozenBox {
  left: number;
  width: number;
  shelf: number;
  height: number;
  paint: Tint;
}

const FROZEN_BOXES: FrozenBox[] = [
  { left: -134, width: 92, shelf: 52, height: 74, paint: ACCENT },
  { left: -36, width: 74, shelf: 52, height: 92, paint: INK },
  { left: -138, width: 70, shelf: 168, height: 88, paint: INK },
  { left: -62, width: 98, shelf: 168, height: 66, paint: ACCENT },
  { left: -134, width: 100, shelf: 284, height: 80, paint: ACCENT },
  { left: -28, width: 66, shelf: 284, height: 60, paint: PAPER },
  { left: -136, width: 66, shelf: 400, height: 62, paint: PAPER },
  { left: -62, width: 96, shelf: 400, height: 54, paint: INK },
];
const boxes = FROZEN_BOXES.map(({ left, width, shelf, height, paint }) =>
  block({ left, right: left + width, bottom: shelf, top: shelf + height }, [-197, -300], { paint }),
);
const flakes = FROZEN_BOXES.filter(({ paint }) => paint !== INK).flatMap(({ left, width, shelf, height }): Stroke[] =>
  snowflake([left + width / 2, shelf + height / 2, -195], height * 0.36, THIN),
);

const ICICLES = [
  [-140, 46],
  [-112, 74],
  [-84, 38],
  [-56, 62],
  [-28, 34],
  [0, 52],
].map(([x = 0, length = 0]): Solid => {
  const top = FREEZER.height - SIDE;
  return {
    outline: [
      { x, y: top },
      { x: x + 13, y: top - length },
      { x: x + 27, y: top },
    ],
    near: -181,
    far: -197,
    paint: PAPER,
    line: THIN,
  };
});

const FREEZER_SKETCH: Sketch = {
  solids: [
    BACK,
    ...boxes,
    ...SIDES.map((side) => block(side, DEPTH, { paint: PAPER, line: THICK })),
    ...ICICLES,
    block(DOOR, [-20, -185], { paint: PAPER, line: THICK }),
  ],
  strokes: flakes,
};

/** A client in her bathrobe, in front of a freezer that is wide open. */
export const MAXIMO: Decor = [
  { sketch: FREEZER_SKETCH },
  { marks: COLD_AIR, x: -32, z: -110 },
  { marks: CLIENT_IN_BATHROBE, x: 58, z: -60 },
];
