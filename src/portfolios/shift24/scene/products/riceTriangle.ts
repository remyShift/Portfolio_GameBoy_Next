import { ExtrudeGeometry, Group, Shape, ShapeGeometry, Vector2 } from 'three';
import { PROJECT_NAMES } from '@/portfolios/shift24/projectNames';
import { KOREAN_KINDS } from '@/portfolios/shift24/signs';
import type { Lettering } from '../lettering';
import { RED } from '../palette';
import { type Painter, print } from '../painter';
import { addMesh, matte } from '../parts';

const RICE = '#f0ede4';
const SEAWEED = '#1b1d1c';
const CORNERS = [new Vector2(0, 0.66), new Vector2(-0.72, -0.56), new Vector2(0.72, -0.56)] as const;
const ROUNDNESS = 0.16;

/** Enigma: a triangle of rice in its seaweed, where a goblin of the game hides. */
export function createRiceTriangle(lettering: Lettering): Group {
  const triangle = new Group();
  const outline = createOutline();
  const front = matte('#fff', {
    map: print([1024, 1024], (painter) => paintFront(painter, lettering)),
    roughness: 0.35,
  });
  const rice = new ExtrudeGeometry(outline, {
    depth: 0.3,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 3,
    curveSegments: 10,
  });
  addMesh(triangle, rice, { material: matte('#d8d4c8', { roughness: 0.35 }), at: [0, 0, -0.15] });
  const face = createFace(outline);
  addMesh(triangle, face, { material: front, at: [0, 0, 0.185] });
  addMesh(triangle, face, { material: front, at: [0, 0, -0.185] }).rotation.y = Math.PI;
  return triangle;
}

/** A triangle whose corners are rounded. */
function createOutline(): Shape {
  const outline = new Shape();
  CORNERS.forEach((corner, index) => {
    const [before, after] = [CORNERS[(index + 2) % 3] ?? corner, CORNERS[(index + 1) % 3] ?? corner];
    const from = towards(corner, before);
    const to = towards(corner, after);
    if (index === 0) outline.moveTo(from.x, from.y);
    else outline.lineTo(from.x, from.y);
    outline.quadraticCurveTo(corner.x, corner.y, to.x, to.y);
  });
  outline.closePath();
  return outline;
}

function towards(corner: Vector2, other: Vector2): Vector2 {
  return other.clone().sub(corner).setLength(ROUNDNESS).add(corner);
}

/** The outline, with the whole picture spread over it. */
function createFace(outline: Shape): ShapeGeometry {
  const face = new ShapeGeometry(outline, 10);
  const [position, uv] = [face.getAttribute('position'), face.getAttribute('uv')];
  for (let index = 0; index < position.count; index++)
    uv.setXY(index, position.getX(index) / 1.5 + 0.5, (position.getY(index) + 0.6) / 1.3);
  return face;
}

const GOBLIN = [
  'r........r',
  'rr.rrrr.rr',
  '.rrrrrrrr.',
  '.rywrrywr.',
  '.rykrrykr.',
  '.rrrrrrrr.',
  '..rkwkwr..',
  '...rrrr...',
];
const GOBLIN_COLOURS: Partial<Record<string, string>> = { r: RED, y: RICE, k: SEAWEED, w: '#fff' };
const PIXEL = 36;

function paintFront(painter: Painter, { hangul }: Lettering) {
  const { width } = painter;
  painter.cover(RICE);
  painter.rect(SEAWEED, [0, 500, width, 524]);
  painter.rect(RED, [0, 484, width, 18]);
  GOBLIN.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      const colour = GOBLIN_COLOURS[letter];
      if (colour) painter.rect(colour, [332 + x * PIXEL, 236 + y * PIXEL, PIXEL + 1, PIXEL + 1]);
    }),
  );
  const middle = width / 2;
  painter.write(PROJECT_NAMES.enigma.toUpperCase(), { font: hangul(168), colour: '#fff', at: [middle, 660] });
  painter.write(KOREAN_KINDS.enigma, { font: hangul(104), colour: '#c9c4b6', at: [middle, 812] });
}
