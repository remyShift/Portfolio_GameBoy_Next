import type { Point } from '@/portfolios/door-to-door/paper/outline';
import { BELL, DOOR, LANDING, STOREY, TURNING } from '@/portfolios/door-to-door/plan';
import { INK, PAPER } from '../drawing/marks';
import { hatch, outlineOf, type Rectangle, SAND, type Sketch, type Solid, THICK, THIN } from './sketch';

export const SLAB = 46;
const SIDE_WALL = 44;
const FRAME = 20;
const HALF_DOOR = DOOR.width / 2;

/** The plate with the name of the floor, over its door, and the one with its number, over the bell. */
export const NAME_PLATE: Rectangle = { left: -165, right: 165, bottom: 632, top: 712 };
export const NUMBER_PLATE: Rectangle = { left: 300, right: 410, bottom: 602, top: 712 };
export const PLATE_FRONT = 12;

const WINDOW: Rectangle = { left: 905, right: 1025, bottom: 560, top: 720 };
const MAT: Rectangle = { left: -125, right: 125, bottom: 0, top: 7 };
const BELL_PLATE: Rectangle = { left: BELL.x - 24, right: BELL.x + 24, bottom: BELL.y - 38, top: BELL.y + 38 };
const OUTER_WALLS: Rectangle[] = [
  { left: LANDING.left - SIDE_WALL, right: LANDING.left, bottom: -SLAB, top: STOREY - SLAB },
  { left: TURNING.right, right: TURNING.right + SIDE_WALL, bottom: -SLAB, top: STOREY - SLAB },
];
const FLOOR_SLAB: Rectangle = { left: LANDING.left, right: LANDING.right, bottom: -SLAB, top: 0 };

/** One floor, the same for all of them, without what moves or what has a name. */
export const STOREY_SKETCH: Sketch = {
  solids: [
    ...wallAroundTheDoor(),
    ...OUTER_WALLS.map((wall) => cutBySaw(wall)),
    cutBySaw(FLOOR_SLAB),
    ...doorFrame(),
    onTheWall({ left: LANDING.left, right: -HALF_DOOR - FRAME, bottom: 0, top: 26 }, { front: 8, line: THIN }),
    onTheWall({ left: HALF_DOOR + FRAME, right: LANDING.right, bottom: 0, top: 26 }, { front: 8, line: THIN }),
    onTheWall(NAME_PLATE, { front: PLATE_FRONT, line: THICK }),
    onTheWall(NUMBER_PLATE, { front: PLATE_FRONT, line: THICK }),
    onTheWall(BELL_PLATE, { front: 14, line: THIN }),
    { outline: roundOutline(BELL, 12), near: 26, far: 14, paint: INK },
    onTheWall(WINDOW, { front: 10, line: THICK }),
    { outline: outlineOf(MAT), near: 190, far: 50, paint: PAPER, line: THIN },
  ],
  strokes: [
    ...[...OUTER_WALLS, FLOOR_SLAB].flatMap((cut) => hatch(cut, LANDING.depth + 1)),
    { from: [965, WINDOW.bottom, 11], to: [965, WINDOW.top, 11], line: THIN },
    { from: [WINDOW.left, 640, 11], to: [WINDOW.right, 640, 11], line: THIN },
    { from: [WINDOW.left - 14, WINDOW.bottom - 6, 20], to: [WINDOW.right + 14, WINDOW.bottom - 6, 20], line: 10 },
  ],
};

function wallAroundTheDoor(): Solid[] {
  const pieces: Rectangle[] = [
    { left: LANDING.left, right: -HALF_DOOR, bottom: 0, top: STOREY },
    { left: -HALF_DOOR, right: HALF_DOOR, bottom: DOOR.height, top: STOREY },
    { left: HALF_DOOR, right: TURNING.right, bottom: 0, top: STOREY },
  ];
  return pieces.map((piece) => ({ outline: outlineOf(piece), near: 0, far: -4, paint: SAND }));
}

function cutBySaw(shape: Rectangle): Solid {
  return { outline: outlineOf(shape), near: LANDING.depth, far: 0, paint: PAPER, line: THICK };
}

function onTheWall(shape: Rectangle, { front, line }: { front: number; line: number }): Solid {
  return { outline: outlineOf(shape), near: front, far: 0, paint: PAPER, line };
}

function doorFrame(): Solid[] {
  const top = DOOR.height + FRAME;
  const shapes: Rectangle[] = [
    { left: -HALF_DOOR - FRAME, right: -HALF_DOOR, bottom: 0, top },
    { left: HALF_DOOR, right: HALF_DOOR + FRAME, bottom: 0, top },
    { left: -HALF_DOOR - FRAME, right: HALF_DOOR + FRAME, bottom: DOOR.height, top },
  ];
  return shapes.map((shape) => ({ outline: outlineOf(shape), near: 18, far: -20, paint: PAPER, line: THIN }));
}

export function roundOutline({ x, y }: Point, radius: number): Point[] {
  const corners = 14;
  return Array.from({ length: corners }, (_, corner) => {
    const angle = (corner / corners) * 2 * Math.PI;
    return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
  });
}
