import { outlineOf, type Rectangle, type Sketch, type Solid, type Stroke } from '../building/sketch';
import { HAND_BEHIND_PHONE, THUMB } from '../drawing/hands';
import { ACCENT, INK, PAPER, type Tint } from '../drawing/marks';
import type { Decor } from './decor';
import { block, polyline, roundedOutline } from './shapes';

const BOX = { width: 112, height: 74, lid: 20, near: -210, far: -325 };
const COLUMNS = [-222, -108, 6, 120];
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7];
const COLOURS: Tint[] = [ACCENT, PAPER, INK, PAPER, ACCENT, INK, PAPER];

const SHOE_SIZE = 62;
const sneakerAt = (left: number, bottom: number): Solid => ({
  outline: [
    [0, 0],
    [1, 0],
    [0.98, 0.16],
    [0.62, 0.3],
    [0.44, 0.56],
    [0.28, 0.46],
    [0.02, 0.54],
  ].map(([x = 0, y = 0]) => ({ x: left + x * SHOE_SIZE, y: bottom + y * SHOE_SIZE })),
  near: BOX.near + 4,
  far: BOX.near,
  paint: INK,
});

function shoeboxAt(left: number, row: number): Solid[] {
  const bottom = row * BOX.height;
  const paint = COLOURS[(row * COLUMNS.length + COLUMNS.indexOf(left)) % COLOURS.length] ?? PAPER;
  const right = left + BOX.width;
  const top = bottom + BOX.height;
  return [
    block({ left: left + 3, right: right - 3, bottom, top: top - BOX.lid }, [BOX.near, BOX.far], { paint }),
    block({ left, right, bottom: top - BOX.lid, top }, [BOX.near + 8, BOX.far], {
      paint: paint === PAPER ? ACCENT : PAPER,
    }),
    ...(paint === INK ? [] : [sneakerAt(left + 24, bottom + 9)]),
  ];
}

const SHOEBOXES: Sketch = { solids: ROWS.flatMap((row) => COLUMNS.flatMap((left) => shoeboxAt(left, row))) };

const PHONE: Rectangle = { left: -88, right: 88, bottom: -170, top: 170 };
const SCREEN: Rectangle = { left: -76, right: 76, bottom: -146, top: 146 };
const FILMED_BOX: Rectangle = { left: -76, right: 76, bottom: -100, top: 92 };
const LABEL: Rectangle = { left: -58, right: 58, bottom: -62, top: 58 };
// Each bar of the code: where it starts, and how wide it is.
const BARS = [
  [-48, 8],
  [-35, 4],
  [-26, 10],
  [-10, 4],
  [-1, 7],
  [11, 4],
  [20, 10],
  [35, 4],
  [43, 6],
].map(([left = 0, width = 0]): Solid => ({
  outline: outlineOf({ left, right: left + width, bottom: -46, top: 42 }),
  near: 9,
  far: 0,
  paint: INK,
}));

const VIEWFINDER: Stroke[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
].flatMap(([x = 1, y = 1]) =>
  polyline(
    [
      [x * 66, y * 44],
      [x * 66, y * 74],
      [x * 36, y * 74],
    ],
    14,
    9,
  ),
);

const PHONE_SKETCH: Sketch = {
  solids: [
    { outline: roundedOutline(PHONE, 24), near: 0, far: -14, paint: INK },
    { outline: outlineOf(SCREEN), near: 2, far: 0, paint: PAPER },
    block(FILMED_BOX, [4, 0], { paint: ACCENT }),
    block({ left: -76, right: 76, bottom: 92, top: 120 }, [6, 0], { paint: PAPER }),
    block(LABEL, [7, 0], { paint: PAPER }),
    ...BARS,
    block({ left: -76, right: 76, bottom: -8, top: 5 }, [12, 0], { paint: ACCENT }),
    { outline: roundedOutline({ left: -20, right: 20, bottom: -134, top: -118 }, 7), near: 8, far: 0, paint: INK },
  ],
  strokes: VIEWFINDER,
};

/** A wall of boxes of sneakers, and a phone that scans one of them. */
export const KICKSFOLIO: Decor = [
  { sketch: SHOEBOXES },
  { marks: HAND_BEHIND_PHONE, x: 6, y: 52, z: -62 },
  { sketch: PHONE_SKETCH, x: -10, y: 262, z: -40, turn: 0.06 },
  { marks: THUMB, x: 6, y: 52, z: -22 },
];
