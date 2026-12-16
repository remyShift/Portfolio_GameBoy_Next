import type { Rectangle, Sketch, Solid, Stroke } from '../building/sketch';
import { roundOutline } from '../building/storey';
import { ACCENT, PAPER } from '../drawing/marks';
import { COSMETICS } from '../drawing/cosmetics';
import { SHOPPER, WORKER } from '../drawing/shopPeople';
import type { Decor } from './decor';
import { block, bricksOn } from './shapes';

const WALL = -318;
/** What is still there of the old wall, and what already took its place. */
const OLD_WALL: Rectangle[] = [
  { left: -235, right: -132, bottom: 0, top: 640 },
  { left: -132, right: 20, bottom: 0, top: 268 },
];
const NEW_PANEL: Rectangle = { left: 20, right: 235, bottom: 0, top: 640 };
const CARRIED_PANEL: Rectangle = { left: -62, right: 62, bottom: -88, top: 88 };

const panelDots = (x: number, y: number, z: number): Solid[] =>
  [-30, 0, 30].flatMap((across, column) =>
    [-50, 0, 50].map((up): Solid => ({
      outline: roundOutline({ x: x + across, y: y + up + (column % 2) * 25 - 12 }, 8),
      near: z + 2,
      far: z,
      paint: ACCENT,
    })),
  );

const LADDER: Stroke[] = [
  { from: [-206, 0, -210], to: [-186, 330, -250], line: 11 },
  { from: [-134, 0, -210], to: [-142, 330, -250], line: 11 },
  ...[50, 110, 170, 230, 290].map((y): Stroke => {
    const share = y / 330;
    return { from: [-206 + 20 * share, y, -210 - 40 * share], to: [-134 - 8 * share, y, -210 - 40 * share], line: 9 };
  }),
];

const SHOP: Sketch = {
  solids: [
    ...OLD_WALL.map((wall) => block(wall, [WALL, WALL - 6], { paint: PAPER })),
    block(NEW_PANEL, [WALL, WALL - 6], { paint: PAPER }),
    ...[90, 250, 410, 570].flatMap((y) => panelDots(70, y, WALL)),
  ],
  strokes: [...OLD_WALL.flatMap((wall) => bricksOn(wall, WALL + 2)), ...LADDER],
};

const NEW_PIECE: Sketch = {
  solids: [block(CARRIED_PANEL, [0, -10], { paint: PAPER, line: 7 }), ...panelDots(0, 0, 0)],
};

/** A shop of cosmetics that stays open: somebody chooses a bottle while the walls are changed behind them. */
export const OLIS_LAB: Decor = [
  { sketch: SHOP },
  { sketch: NEW_PIECE, x: -22, y: 462, z: -232, turn: 0.12 },
  { marks: COSMETICS, x: -34, z: -110 },
  { marks: WORKER, x: -158, y: 216, z: -222, scale: 0.66 },
  { marks: SHOPPER, x: 66, z: -56, scale: 0.86, facesLeft: true },
];
