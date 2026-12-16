import { roundOutline } from '../building/storey';
import { type Sketch, type Solid, type Stroke, THICK, THIN } from '../building/sketch';
import { BEARDED_COLLEAGUE, NAME_ON_A_SHEET, WAVING_COLLEAGUE } from '../drawing/colleagues';
import { ACCENT, INK, PAPER } from '../drawing/marks';
import type { Decor } from './decor';
import { block, polyline, roundedOutline } from './shapes';

const TABLE = { top: 208, near: -150, far: -240 };

const laptopAt = (x: number): Solid[] => [
  {
    outline: roundedOutline({ left: x - 46, right: x + 46, bottom: TABLE.top, top: TABLE.top + 62 }, 8),
    near: -186,
    far: -192,
    paint: PAPER,
    line: THIN,
  },
  { outline: roundOutline({ x, y: TABLE.top + 32 }, 8), near: -184, far: -186, paint: INK },
];

const LAMP: Solid[] = [
  {
    outline: [
      { x: -92, y: 470 },
      { x: 28, y: 470 },
      { x: -8, y: 520 },
      { x: -56, y: 520 },
    ],
    near: -120,
    far: -180,
    paint: INK,
    line: THIN,
  },
  { outline: roundOutline({ x: -32, y: 468 }, 15), near: -140, far: -150, paint: PAPER },
];
const LIGHT: Stroke[] = [
  { from: [-32, 520, -150], to: [-32, 640, -150], line: THIN },
  { from: [-32, 440, -140], to: [-32, 412, -140], line: THIN },
  { from: [-70, 444, -140], to: [-88, 418, -140], line: THIN },
  { from: [6, 444, -140], to: [24, 418, -140], line: THIN },
];

const OFFICE: Sketch = {
  solids: [
    block({ left: -235, right: 235, bottom: TABLE.top - 20, top: TABLE.top }, [TABLE.near, TABLE.far], {
      paint: PAPER,
    }),
    block({ left: -200, right: -184, bottom: 0, top: TABLE.top - 20 }, [TABLE.near, TABLE.far], { paint: PAPER }),
    block({ left: 108, right: 124, bottom: 0, top: TABLE.top - 20 }, [TABLE.near, TABLE.far], { paint: PAPER }),
    ...laptopAt(-146),
    ...laptopAt(74),
    ...LAMP,
  ],
  strokes: LIGHT,
};

const CHAIR: Sketch = {
  solids: [
    {
      outline: roundedOutline({ left: -66, right: 66, bottom: 168, top: 330 }, 30),
      near: -24,
      far: -40,
      paint: ACCENT,
      line: THICK,
    },
    {
      outline: roundedOutline({ left: -76, right: 76, bottom: 122, top: 152 }, 13),
      near: 50,
      far: -44,
      paint: ACCENT,
      line: THICK,
    },
    block({ left: -8, right: 8, bottom: 40, top: 122 }, [6, -10], { paint: INK }),
    { outline: roundOutline({ x: -70, y: 12 }, 12), near: 20, far: 4, paint: INK },
    { outline: roundOutline({ x: 70, y: 12 }, 12), near: 20, far: 4, paint: INK },
    { outline: roundOutline({ x: 0, y: 10 }, 12), near: 50, far: 34, paint: INK },
  ],
  strokes: [
    ...polyline(
      [
        [-70, 24],
        [0, 46],
        [70, 24],
      ],
      8,
      12,
    ),
    { from: [0, 46, 6], to: [0, 22, 40], line: 12 },
    ...[-1, 1].flatMap((side) =>
      polyline(
        [
          [side * 66, 138],
          [side * 88, 150],
          [side * 88, 206],
          [side * 62, 206],
        ],
        -10,
        10,
      ),
    ),
  ],
};

/** The office of a team, with an empty chair that waits for somebody. */
export const YOUR_PLACE: Decor = [
  { marks: BEARDED_COLLEAGUE, x: -160, y: -18, z: -262 },
  { marks: WAVING_COLLEAGUE, x: 80, y: -18, z: -262, facesLeft: true },
  { sketch: OFFICE },
  { sketch: CHAIR, x: -18, z: -70 },
  { marks: NAME_ON_A_SHEET, x: -18, y: 136, z: -84 },
];
