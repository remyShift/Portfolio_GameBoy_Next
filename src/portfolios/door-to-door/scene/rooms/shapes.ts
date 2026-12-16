import type { Point } from '@/portfolios/door-to-door/paper/outline';
import { type Corner, outlineOf, type Rectangle, type Solid, type Stroke, THIN } from '../building/sketch';
import type { Tint } from '../drawing/marks';

const HALF_TURN = Math.PI;

/** How far from the wall the front and the back of something are. */
export type Depth = [near: number, far: number];

/** Something square, with its edges drawn thin unless told otherwise. */
export function block(
  shape: Rectangle,
  [near, far]: Depth,
  { paint, line = THIN }: { paint: Tint; line?: number },
): Solid {
  return { outline: outlineOf(shape), near, far, paint, line };
}

/** A line of the pen that goes through several points, all as far from the wall. */
export function polyline(points: readonly (readonly [x: number, y: number])[], z: number, line: number): Stroke[] {
  return points.slice(1).map(([x, y], index) => {
    const [fromX, fromY] = points[index] ?? [x, y];
    return { from: [fromX, fromY, z], to: [x, y, z], line };
  });
}

const BRICK = { width: 66, height: 34 };

/** The joints of a wall of bricks, on its front. */
export function bricksOn({ left, right, bottom, top }: Rectangle, z: number): Stroke[] {
  const rows = Math.ceil((top - bottom) / BRICK.height);
  return Array.from({ length: rows }, (_, row) => bottom + row * BRICK.height).flatMap((y, row): Stroke[] => {
    const start = left + (row % 2 === 0 ? BRICK.width / 2 : BRICK.width);
    const count = Math.max(Math.ceil((right - start) / BRICK.width), 0);
    const joints = Array.from({ length: count }, (_, joint) => start + joint * BRICK.width);
    return [
      { from: [left, y, z], to: [right, y, z], line: 3 },
      ...joints.map((x): Stroke => ({ from: [x, y, z], to: [x, Math.min(y + BRICK.height, top), z], line: 3 })),
    ];
  });
}

/** A rectangle with its corners cut round. */
export function roundedOutline({ left, right, bottom, top }: Rectangle, radius: number): Point[] {
  const corners = [
    { x: right - radius, y: top - radius, start: 0 },
    { x: left + radius, y: top - radius, start: HALF_TURN / 2 },
    { x: left + radius, y: bottom + radius, start: HALF_TURN },
    { x: right - radius, y: bottom + radius, start: -HALF_TURN / 2 },
  ];
  return corners.flatMap(({ x, y, start }) =>
    [0, 0.33, 0.67, 1].map((share) => {
      const angle = start + (share * HALF_TURN) / 2;
      return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
    }),
  );
}

/** Three strokes that cross, with the tips of a flake of snow. */
export function snowflake([x, y, z]: Corner, radius: number, line: number): Stroke[] {
  return [0, 1, 2, 3, 4, 5].flatMap((branch): Stroke[] => {
    const angle = HALF_TURN / 2 + (branch * HALF_TURN) / 3;
    const at = (share: number, turn = 0): Corner => [
      x + radius * share * Math.cos(angle + turn),
      y + radius * share * Math.sin(angle + turn),
      z,
    ];
    return [
      { from: [x, y, z], to: at(1), line },
      { from: at(0.55), to: at(0.95, 0.42), line },
      { from: at(0.55), to: at(0.95, -0.42), line },
    ];
  });
}
