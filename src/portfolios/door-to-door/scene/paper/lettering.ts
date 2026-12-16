import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { FIGURE_MIDDLE, GROUND } from '../drawing/figure';
import type { Lettering } from '../drawing/marks';
import { createPen } from '../drawing/pen';
import { PIXELS_PER_UNIT, textureOf } from './cutOut';

const WIDTH = 120;
// Enough for the accent of a capital.
const LINE_HEIGHT = 1.25;
const JUST_IN_FRONT = 0.6;

/** A word on a sheet of its own, so that it can be turned the right way round on an object that is not. */
export function createLettering(lettering: Lettering, fontFamily: string): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const { x, y, size } = lettering;
  const height = size * LINE_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXELS_PER_UNIT;
  canvas.height = Math.ceil(height * PIXELS_PER_UNIT);

  const { write, whiten } = createPen(canvas, {
    scale: PIXELS_PER_UNIT,
    left: x - WIDTH / 2,
    top: y - height / 2,
  });
  write(lettering, fontFamily);
  whiten();

  const material = new MeshBasicMaterial({ map: textureOf(canvas), toneMapped: false });
  const word = new Mesh(new PlaneGeometry(WIDTH, height), material);
  word.position.set(x - FIGURE_MIDDLE, GROUND - y, JUST_IN_FRONT);
  return word;
}
