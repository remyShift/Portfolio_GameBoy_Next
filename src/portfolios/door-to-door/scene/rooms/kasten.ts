import { roundOutline } from '../building/storey';
import { type Sketch, type Solid, type Stroke, THICK, THIN } from '../building/sketch';
import { ARCHIVIST } from '../drawing/archivist';
import { ACCENT, INK, PAPER } from '../drawing/marks';
import type { Decor } from './decor';
import { block } from './shapes';

const DRAWER = { width: 86, height: 70 };
const COLUMNS = [0, 1, 2, 3, 4, 5];
const ROWS = [0, 1, 2, 3, 4, 5, 6, 7];
const CABINET = { left: -232, near: -250 };
const PULLED = [
  { column: 0, row: 5, by: 90 },
  { column: 3, row: 6, by: 70 },
  { column: 1, row: 7, by: 40 },
];

const drawers = COLUMNS.flatMap((column) => ROWS.map((row) => ({ column, row }))).flatMap(
  ({ column, row }): Solid[] => {
    const left = CABINET.left + column * DRAWER.width;
    const bottom = row * DRAWER.height + 12;
    const { by } = PULLED.find((drawer) => drawer.column === column && drawer.row === row) ?? { by: 0 };
    const near = CABINET.near + by;
    const middle = left + DRAWER.width / 2;
    return [
      block(
        { left: left + 4, right: left + DRAWER.width - 4, bottom: bottom + 4, top: bottom + DRAWER.height - 4 },
        [near, -320],
        {
          paint: by ? ACCENT : PAPER,
        },
      ),
      block({ left: middle - 22, right: middle + 22, bottom: bottom + 36, top: bottom + 54 }, [near + 3, near], {
        paint: PAPER,
      }),
      { outline: roundOutline({ x: middle, y: bottom + 20 }, 7), near: near + 12, far: near, paint: INK },
      ...(by ? cardsIn(left, { top: bottom + DRAWER.height - 4, near }) : []),
    ];
  },
);

function cardsIn(left: number, { top, near }: { top: number; near: number }): Solid[] {
  return [14, 34, 54].map((behind, index) =>
    block(
      { left: left + 12, right: left + DRAWER.width - 12, bottom: top, top: top + 14 + index * 7 },
      [near - behind, near - behind - 2],
      {
        paint: PAPER,
      },
    ),
  );
}

const DESK = { top: 178, near: -90, far: -190 };
const LAMP: Solid[] = [
  block({ left: -186, right: -126, bottom: DESK.top, top: DESK.top + 10 }, [-110, -160], { paint: INK }),
  block({ left: -160, right: -152, bottom: DESK.top + 10, top: DESK.top + 92 }, [-132, -140], { paint: INK }),
  {
    outline: [
      { x: -204, y: DESK.top + 84 },
      { x: -108, y: DESK.top + 84 },
      { x: -128, y: DESK.top + 126 },
      { x: -184, y: DESK.top + 126 },
    ],
    near: -112,
    far: -160,
    paint: ACCENT,
    line: 5,
  },
];
const PILE = [0, 1, 2].map((card) =>
  block(
    { left: 44 + card * 5, right: 116 + card * 3, bottom: DESK.top + card * 11, top: DESK.top + 11 + card * 11 },
    [-104, -150],
    { paint: card === 1 ? ACCENT : PAPER },
  ),
);
const DESK_LINES: Stroke[] = [
  { from: [-170, 150, -86], to: [-170, 20, -86], line: THIN },
  { from: [-60, 150, -86], to: [-60, 20, -86], line: THIN },
  { from: [50, 150, -86], to: [50, 20, -86], line: THIN },
];

const CABINET_SKETCH: Sketch = {
  solids: [block({ left: -235, right: 235, bottom: 0, top: 640 }, [-316, -322], { paint: INK }), ...drawers],
};
const DESK_SKETCH: Sketch = {
  solids: [
    block({ left: -225, right: 150, bottom: 0, top: DESK.top - 20 }, [DESK.near, DESK.far], {
      paint: PAPER,
      line: THICK,
    }),
    block({ left: -235, right: 165, bottom: DESK.top - 20, top: DESK.top }, [DESK.near + 10, DESK.far], { paint: INK }),
    ...LAMP,
    ...PILE,
  ],
  strokes: DESK_LINES,
};

/** A wall of drawers full of cards, and the archivist who knows where each one is. */
export const KASTEN: Decor = [
  { sketch: CABINET_SKETCH },
  { marks: ARCHIVIST, x: -36, y: 2, z: -200 },
  { sketch: DESK_SKETCH },
];
