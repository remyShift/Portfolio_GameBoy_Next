import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { createPen } from '../drawing/pen';
import { ovalPath } from '../drawing/paths';
import { textureOf } from './cutOut';

const WIDTH = 210;
const DEPTH = 66;
const PIXELS_PER_UNIT = 2.5;
const HATCH = { gap: 18, slant: 66, line: 6 };
const JUST_ABOVE_THE_GROUND = 0.5;

/** The shadow on the ground, hatched with the pen. */
export function createShadow(): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXELS_PER_UNIT;
  canvas.height = DEPTH * PIXELS_PER_UNIT;
  const { draw, stayWithin } = createPen(canvas, { scale: PIXELS_PER_UNIT, left: 0, top: 0 });
  stayWithin(ovalPath({ x: WIDTH / 2, y: DEPTH / 2, width: WIDTH, height: DEPTH }));
  draw({ path: hatchedPath(), line: HATCH.line });

  const material = new MeshBasicMaterial({ map: textureOf(canvas), transparent: true, toneMapped: false });
  const shadow = new Mesh(new PlaneGeometry(WIDTH, DEPTH), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = JUST_ABOVE_THE_GROUND;
  return shadow;
}

function hatchedPath(): string {
  const count = Math.ceil((WIDTH + HATCH.slant) / HATCH.gap);
  return Array.from({ length: count }, (_, index) => index * HATCH.gap - HATCH.slant)
    .map((start) => `M${start} 0 L${start + HATCH.slant} ${DEPTH}`)
    .join(' ');
}
