import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { FIGURE_MIDDLE, GROUND } from '../drawing/figure';
import type { Lettering } from '../drawing/marks';
import { createPen } from '../drawing/pen';
import { PIXELS_PER_UNIT, textureOf } from './cutOut';

const WIDTH = 120;
// Enough for the accent of a capital.
const LINE_HEIGHT = 1.25;
const JUST_IN_FRONT = 0.6;

type WordSheet = Mesh<PlaneGeometry, MeshBasicMaterial>;

/** A word on a sheet of its own, so that it can be turned the right way round on an object that is not. */
export function createLettering(lettering: Lettering, fontFamily: string): WordSheet {
  const { x, y, size } = lettering;
  const word = createWordSheet(lettering, { width: WIDTH, height: size * LINE_HEIGHT }, fontFamily);
  word.position.set(x - FIGURE_MIDDLE, GROUND - y, JUST_IN_FRONT);
  return word;
}

/** A word in the middle of a white sheet. */
export function createWordSheet(
  word: Pick<Lettering, 'text' | 'size' | 'ink'>,
  { width, height }: { width: number; height: number },
  fontFamily: string,
): WordSheet {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * PIXELS_PER_UNIT);
  canvas.height = Math.ceil(height * PIXELS_PER_UNIT);

  const { write, whiten } = createPen(canvas, { scale: PIXELS_PER_UNIT, left: 0, top: 0 });
  write({ ...word, x: width / 2, y: height / 2 }, fontFamily);
  whiten();

  const material = new MeshBasicMaterial({ map: textureOf(canvas), toneMapped: false });
  return new Mesh(new PlaneGeometry(width, height), material);
}
