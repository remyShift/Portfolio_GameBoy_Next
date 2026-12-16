import { roundOutline } from '../building/storey';
import { type Sketch, type Solid, type Stroke, THICK, THIN } from '../building/sketch';
import { ACCENT, INK, PAPER, type Tint } from '../drawing/marks';
import type { Decor } from './decor';
import { block, polyline, roundedOutline } from './shapes';

const MACHINE = { left: -158, right: 112, bottom: 150, top: 505 };
const FRONT = -120;

const PAD = { size: 50, gap: 12 };
// The rhythm that is programmed on the machine, from its top line to its bottom one.
const PATTERN: Tint[][] = [
  [ACCENT, PAPER, PAPER, ACCENT],
  [PAPER, ACCENT, PAPER, PAPER],
  [ACCENT, PAPER, ACCENT, PAPER],
];
const pads = PATTERN.flatMap((line, row) =>
  line.map((paint, column): Solid => {
    const left = MACHINE.left + 18 + column * (PAD.size + PAD.gap);
    const top = 408 - row * (PAD.size + PAD.gap);
    return {
      outline: roundedOutline({ left, right: left + PAD.size, bottom: top - PAD.size, top }, 9),
      near: FRONT + 14,
      far: FRONT,
      paint,
    };
  }),
);

const KNOBS = [-30, 22, 74].map((x): Solid => ({
  outline: roundOutline({ x, y: 456 }, 19),
  near: FRONT + 18,
  far: FRONT,
  paint: PAPER,
}));
const POINTERS = [
  [-30, -40, 470],
  [22, 22, 474],
  [74, 86, 468],
].map(([x = 0, tip = 0, y = 0]): Stroke => ({ from: [x, 456, FRONT + 20], to: [tip, y, FRONT + 20], line: 7 }));

const SCREEN = { left: -142, right: -64, bottom: 432, top: 482 };
const BEAT = polyline(
  [
    [-136, 452],
    [-120, 452],
    [-112, 472],
    [-100, 438],
    [-92, 460],
    [-86, 452],
    [-70, 452],
  ],
  FRONT + 12,
  5,
);

const PLANKS = [-112, -62, -12, 38, 88].map((x): Stroke => ({ from: [x, 92, -82], to: [x, 206, -82], line: THIN }));
const WHEELS = [-112, 64].flatMap((x): Solid[] => [
  { outline: roundOutline({ x, y: 48 }, 42), near: -66, far: -84, paint: INK },
  { outline: roundOutline({ x, y: 48 }, 26), near: -63, far: -66, paint: PAPER },
  { outline: roundOutline({ x, y: 48 }, 10), near: -60, far: -63, paint: INK },
]);

const WAGON: Sketch = {
  solids: [
    { outline: roundedOutline(MACHINE, 16), near: FRONT, far: -260, paint: INK },
    block(SCREEN, [FRONT + 8, FRONT], { paint: ACCENT }),
    ...KNOBS,
    ...pads,
    block({ left: -172, right: 126, bottom: 88, top: 210 }, [-86, -280], { paint: PAPER, line: THICK }),
    block({ left: -182, right: 136, bottom: 66, top: 90 }, [-76, -290], { paint: INK }),
    ...WHEELS,
    block({ left: -235, right: 235, bottom: 0, top: 9 }, [-64, -90], { paint: INK }),
  ],
  strokes: [
    ...POINTERS,
    ...BEAT,
    ...PLANKS,
    ...[-200, -140, -80, -20, 40, 100, 160].map((x): Stroke => ({ from: [x, 3, -40], to: [x + 14, 3, -110], line: 9 })),
  ],
};

/** A small wagon, all filled by a giant drum machine. */
export const LE_WAGON: Decor = [{ sketch: WAGON }];
