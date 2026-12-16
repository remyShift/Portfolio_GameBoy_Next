import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';
// Why: from 'three' itself, it would join what every scene shares, and the GameBoy would download it for nothing.
import { Earcut } from 'three/src/extras/Earcut.js';
import { INK } from '../drawing/marks';
import type { Corner, Sketch, Solid, Stroke } from './sketch';

/** How many times each sketch is drawn. The lines tremble when one drawing takes the place of another. */
const DRAWINGS = 2;
// A hand does not draw a long line straight: it wavers about this often, and this much.
const WAVER_EVERY = 95;
const WAVER = 2.6;
/** The four sides of a stroke, as pairs of the corners of its ends. */
const SIDES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
] as const;

type FourCorners = [Corner, Corner, Corner, Corner];

interface Surface {
  corners: Corner[];
  paint: string;
}

/** Draws the same sketch a few times by hand. Each drawing is one geometry, which is one thing to draw for the screen. */
export function inkSketch(sketch: Sketch): BufferGeometry[] {
  const faces = sketch.solids.flatMap(facesOf);
  const strokes = [...sketch.solids.flatMap(edgesOf), ...(sketch.strokes ?? [])];
  return Array.from({ length: DRAWINGS }, (_, drawing) =>
    geometryOf([...faces, ...strokes.flatMap((stroke) => trace(stroke, drawing))]),
  );
}

function geometryOf(surfaces: Surface[]): BufferGeometry {
  const geometry = new BufferGeometry();
  const positions = surfaces.flatMap(({ corners }) => corners.flat());
  const colors = surfaces.flatMap(({ corners, paint }) => {
    const { r, g, b } = new Color(paint);
    return corners.flatMap(() => [r, g, b]);
  });
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

/** The front of a solid and its sides. Nobody goes behind it. */
function facesOf({ outline, near, far, paint }: Solid): Surface[] {
  const front = Earcut.triangulate(outline.flatMap(({ x, y }) => [x, y])).map((index): Corner => {
    const { x, y } = outline[index] ?? { x: 0, y: 0 };
    return [x, y, near];
  });
  const sides = outline.map((point, index): Surface => {
    const next = outline[(index + 1) % outline.length] ?? point;
    return {
      corners: twoTriangles([
        [point.x, point.y, near],
        [next.x, next.y, near],
        [next.x, next.y, far],
        [point.x, point.y, far],
      ]),
      paint,
    };
  });
  return [{ corners: front, paint }, ...sides];
}

function edgesOf({ outline, near, far, line }: Solid): Stroke[] {
  if (!line) return [];
  return outline.flatMap((point, index) => {
    const next = outline[(index + 1) % outline.length] ?? point;
    return [
      { from: [point.x, point.y, near], to: [next.x, next.y, near], line },
      { from: [point.x, point.y, far], to: [next.x, next.y, far], line },
      { from: [point.x, point.y, near], to: [point.x, point.y, far], line },
    ];
  });
}

/** A line as thick from every side, in a few parts that waver. */
function trace({ from, to, line }: Stroke, drawing: number): Surface[] {
  const [start, end] = [new Vector3(...from), new Vector3(...to)];
  const parts = Math.max(1, Math.round(start.distanceTo(end) / WAVER_EVERY));
  const points = Array.from({ length: parts + 1 }, (_, part) => waver(start.clone().lerp(end, part / parts), drawing));
  return points
    .slice(1)
    .map((point, index) => ({ corners: barBetween(points[index] ?? point, point, line), paint: INK }));
}

function barBetween(start: Vector3, end: Vector3, thickness: number): Corner[] {
  const along = end.clone().sub(start).normalize();
  const reference = Math.abs(along.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const across = along
    .clone()
    .cross(reference)
    .normalize()
    .multiplyScalar(thickness / 2);
  const over = across.clone().cross(along);
  // Why: each part goes a little past its ends, or a gap would show where two of them meet.
  const overlap = along.multiplyScalar(thickness / 3);
  const ringAround = (point: Vector3): FourCorners => {
    const cornerAt = (offset: Vector3): Corner => point.clone().add(offset).toArray();
    return [cornerAt(across), cornerAt(over), cornerAt(across.clone().negate()), cornerAt(over.clone().negate())];
  };
  const startRing = ringAround(start.clone().sub(overlap));
  const endRing = ringAround(end.clone().add(overlap));

  return SIDES.flatMap(([one, next]) => twoTriangles([startRing[one], startRing[next], endRing[next], endRing[one]]));
}

function twoTriangles([first, second, third, last]: FourCorners): Corner[] {
  return [first, second, third, first, third, last];
}

/** Why: two lines that meet at a corner have to waver together, so the place decides how much, and not chance. */
function waver({ x, y, z }: Vector3, drawing: number): Vector3 {
  const shift = (axis: number) => {
    const noise = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + (drawing * 3 + axis) * 41.17) * 43758.5453;
    return (noise - Math.floor(noise) - 0.5) * 2 * WAVER;
  };
  return new Vector3(x + shift(0), y + shift(1), z + shift(2));
}
