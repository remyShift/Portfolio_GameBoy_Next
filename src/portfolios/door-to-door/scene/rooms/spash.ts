import { roundOutline } from '../building/storey';
import { outlineOf, type Rectangle, type Sketch, type Solid, type Stroke } from '../building/sketch';
import { ACCENT, INK, PAPER } from '../drawing/marks';
import { RECORDING, SMASHING_PLAYER, WAITING_PLAYER } from '../drawing/players';
import type { Decor } from './decor';
import { block, polyline } from './shapes';

/** Seen from above, as the camera of the club sees it: the far end is narrower. */
const COURT = { bottom: 0, top: 330, z: -300 };
const courtAt = (share: number, height: number): [x: number, y: number] => {
  const half = 190 - height * 0.1;
  return [-60 + (share * 2 - 1) * half, height];
};
const lineAcross = (height: number): Stroke[] => polyline([courtAt(0, height), courtAt(1, height)], COURT.z + 4, 5);

const FLOOR: Solid = {
  outline: [courtAt(0, COURT.bottom), courtAt(1, COURT.bottom), courtAt(1, COURT.top), courtAt(0, COURT.top)].map(
    ([x, y]) => ({ x, y }),
  ),
  near: COURT.z,
  far: COURT.z - 4,
  paint: PAPER,
  line: 6,
};

/** The glass at the back of the court, under its fence. */
const CAGE: Rectangle = { left: -217, right: 97, bottom: 330, top: 520 };
const cage: Stroke[] = [
  ...[0, 1, 2, 3, 4, 5, 6].map((post): Stroke => {
    const x = CAGE.left + (post * (CAGE.right - CAGE.left)) / 6;
    return { from: [x, CAGE.bottom, COURT.z], to: [x, CAGE.top, COURT.z], line: 4 };
  }),
  ...[CAGE.top, 474, 428].map((y): Stroke => ({
    from: [CAGE.left, y, COURT.z],
    to: [CAGE.right, y, COURT.z],
    line: 4,
  })),
];

const NET: Rectangle = { left: -218, right: 98, bottom: 196, top: 244 };
const net: Stroke[] = [
  ...Array.from({ length: 12 }, (_, index): Stroke => {
    const x = NET.left + 14 + index * 26;
    return { from: [x, NET.bottom, -276], to: [x, NET.top, -276], line: 3 };
  }),
  ...[212, 228].map((y): Stroke => ({ from: [NET.left, y, -276], to: [NET.right, y, -276], line: 3 })),
  { from: [NET.left, NET.top, -276], to: [NET.right, NET.top, -276], line: 12 },
];

const PITCH: Sketch = {
  solids: [FLOOR, block(CAGE, [COURT.z - 6, COURT.z - 10], { paint: PAPER })],
  strokes: [
    ...lineAcross(88),
    ...lineAcross(292),
    ...polyline([courtAt(0.5, 88), courtAt(0.5, 292)], COURT.z + 4, 5),
    ...cage,
    ...net,
  ],
};

const BORDER = 9;

/** What the AI has recognised, with the tab where it says what it is. */
const frameAround = ({ left, right, bottom, top }: Rectangle, z: number): Solid[] => [
  ...[
    { left, right, bottom, top: bottom + BORDER },
    { left, right, bottom: top - BORDER, top },
    { left, right: left + BORDER, bottom, top },
    { left: right - BORDER, right, bottom, top },
  ].map((side): Solid => ({ outline: outlineOf(side), near: z, far: z - 3, paint: ACCENT })),
  { outline: outlineOf({ left, right: left + 48, bottom: top, top: top + 20 }), near: z, far: z - 3, paint: INK },
];

const VIEWFINDER: Stroke[] = [
  { x: -158, y: 26, right: 1, up: 1 },
  { x: 146, y: 26, right: -1, up: 1 },
  { x: 146, y: 540, right: -1, up: -1 },
  { x: -158, y: 540, right: 1, up: -1 },
].flatMap(({ x, y, right, up }) =>
  polyline(
    [
      [x + right * 44, y],
      [x, y],
      [x, y + up * 44],
    ],
    -24,
    9,
  ),
);

const ANALYSIS: Sketch = {
  solids: [
    ...frameAround({ left: -48, right: 140, bottom: 40, top: 318 }, -40),
    ...frameAround({ left: -192, right: -104, bottom: 248, top: 420 }, -200),
    ...frameAround({ left: -34, right: 22, bottom: 400, top: 456 }, -60),
    { outline: roundOutline({ x: -6, y: 428 }, 15), near: -62, far: -70, paint: INK },
  ],
  strokes: VIEWFINDER,
};

/** A game of padel as a camera films it, with a frame around the ball and each player. */
export const SPASH: Decor = [
  { sketch: PITCH },
  { marks: WAITING_PLAYER, x: -152, y: 238, z: -210, scale: 0.38 },
  { marks: SMASHING_PLAYER, x: 42, y: 46, z: -60, scale: 0.56, facesLeft: true },
  { sketch: ANALYSIS },
  { marks: RECORDING, x: -44, y: 8, z: -22 },
];
