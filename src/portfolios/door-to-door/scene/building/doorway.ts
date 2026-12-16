import { DOOR } from '@/portfolios/door-to-door/plan';
import { INK, PAPER } from '../drawing/marks';
import {
  type Corner,
  outlineOf,
  type Rectangle,
  SAND,
  type Sketch,
  type Solid,
  type Stroke,
  THICK,
  THIN,
} from './sketch';
import { roundOutline } from './storey';

const LEAF = 9;
const PANELS: Rectangle[] = [
  { left: 42, right: 150, bottom: 50, top: 245 },
  { left: 180, right: 288, bottom: 50, top: 245 },
  { left: 42, right: 150, bottom: 300, top: 520 },
  { left: 180, right: 288, bottom: 300, top: 520 },
];
const KNOB = { x: DOOR.width - 22, y: 272 };

/** The door itself, from its hinges at x = 0. Both of its sides are seen: it opens towards the visitor. */
export const DOOR_LEAF: Sketch = {
  solids: [
    {
      outline: outlineOf({ left: 2, right: DOOR.width - 2, bottom: 4, top: DOOR.height - 2 }),
      near: LEAF,
      far: -LEAF,
      paint: PAPER,
      line: THICK,
    },
    ...[1, -1].flatMap((side) => [
      ...PANELS.map((panel): Solid => onTheLeaf(panel, side)),
      { outline: roundOutline(KNOB, 13), near: side * (LEAF + 26), far: side * LEAF, paint: INK } as const,
    ]),
  ],
};

function onTheLeaf(panel: Rectangle, side: number): Solid {
  return { outline: outlineOf(panel), near: side * (LEAF + 4), far: side * LEAF, paint: PAPER, line: THIN };
}

/** Behind the door: wider than it, so that no wall is seen on its sides but its own. */
const ROOM = { left: -235, right: 235, height: 640, depth: 330 };

const AROUND_THE_ROOM: Rectangle[] = [
  { left: ROOM.left, right: ROOM.right, bottom: -6, top: 0 },
  { left: ROOM.left - 6, right: ROOM.left, bottom: 0, top: ROOM.height },
  { left: ROOM.right, right: ROOM.right + 6, bottom: 0, top: ROOM.height },
  { left: ROOM.left, right: ROOM.right, bottom: ROOM.height, top: ROOM.height + 6 },
];

/** A room without anything in it yet. */
export const EMPTY_ROOM: Sketch = {
  solids: [
    {
      outline: outlineOf({ left: ROOM.left, right: ROOM.right, bottom: 0, top: ROOM.height }),
      near: -ROOM.depth,
      far: -ROOM.depth - 4,
      paint: SAND,
    },
    ...AROUND_THE_ROOM.map((side): Solid => ({ outline: outlineOf(side), near: -2, far: -ROOM.depth, paint: SAND })),
  ],
  strokes: insideEdges(),
};

/** Drawn on the walls of the room, and not inside them, where half of each line would be lost. */
function insideEdges(): Stroke[] {
  const [left, right, bottom, top, back] = [ROOM.left + 3, ROOM.right - 3, 3, ROOM.height - 3, 3 - ROOM.depth];
  const corners: Corner[] = [
    [left, bottom, back],
    [right, bottom, back],
    [right, top, back],
    [left, top, back],
  ];
  return corners.flatMap((corner, index) => {
    const [x, y] = corner;
    return [
      { from: corner, to: corners[(index + 1) % corners.length] ?? corner, line: THIN },
      { from: corner, to: [x, y, -12], line: THIN },
    ];
  });
}
