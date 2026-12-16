import { BufferGeometry, Color, Float32BufferAttribute, Vector2 } from 'three';
// Why: from 'three' itself, it would join what every scene shares, and the GameBoy would download it for nothing.
import { Earcut } from 'three/src/extras/Earcut.js';
import type { Point } from '@/portfolios/door-to-door/paper/outline';
import { INK, PAPER } from '../drawing/marks';
import { type Box, FIGURE_MIDDLE, GROUND } from '../drawing/figure';

export const PAPER_THICKNESS = 6;
// The far edge of the slice is inked, or a white sheet would have no end on a white wall.
const INKED_SHARE = 0.4;

/** The materials of a sheet, in the order of its groups. */
export const SHEET_PARTS = ['drawing', 'slice'] as const;

/** Gives its thickness to a sheet of paper: the side that is drawn, and the slice. Nobody ever sees its back. */
export function extrudePaper(outline: readonly Point[], box: Box): BufferGeometry {
  const corners = outline.map(({ x, y }) => new Vector2(x - FIGURE_MIDDLE, GROUND - y));
  const front = frontOf(corners, box);
  const slice = [
    ...bandAround(corners, { near: 0, far: PAPER_THICKNESS * (1 - INKED_SHARE), tint: PAPER }),
    ...bandAround(corners, { near: PAPER_THICKNESS * (1 - INKED_SHARE), far: PAPER_THICKNESS, tint: INK }),
  ];
  const vertices = [...front, ...slice];

  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      vertices.flatMap(({ position }) => position),
      3,
    ),
  );
  geometry.setAttribute(
    'uv',
    new Float32BufferAttribute(
      vertices.flatMap(({ uv }) => uv),
      2,
    ),
  );
  geometry.setAttribute(
    'color',
    new Float32BufferAttribute(
      vertices.flatMap(({ color }) => color),
      3,
    ),
  );
  geometry.addGroup(0, front.length, SHEET_PARTS.indexOf('drawing'));
  geometry.addGroup(front.length, slice.length, SHEET_PARTS.indexOf('slice'));
  return geometry;
}

interface Vertex {
  position: [number, number, number];
  uv: [number, number];
  color: [number, number, number];
}

function frontOf(corners: Vector2[], { left, top, width, height }: Box): Vertex[] {
  const flatCorners = corners.flatMap(({ x, y }) => [x, y]);
  return Earcut.triangulate(flatCorners)
    .map((index) => corners[index] ?? new Vector2())
    .map(({ x, y }) => ({
      position: [x, y, 0],
      uv: [(x + FIGURE_MIDDLE - left) / width, 1 - (GROUND - y - top) / height],
      color: [1, 1, 1],
    }));
}

/** A strip all around the sheet, at some depth behind its front. */
function bandAround(corners: Vector2[], { near, far, tint }: { near: number; far: number; tint: string }): Vertex[] {
  const { r, g, b } = new Color(tint);
  const vertexAt = ({ x, y }: Vector2, depth: number): Vertex => ({
    position: [x, y, -depth],
    uv: [0, 0],
    color: [r, g, b],
  });
  return corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length] ?? corner;
    const [nearCorner, farCorner] = [vertexAt(corner, near), vertexAt(corner, far)];
    const [nearNext, farNext] = [vertexAt(next, near), vertexAt(next, far)];
    return [nearCorner, nearNext, farCorner, farCorner, nearNext, farNext];
  });
}
