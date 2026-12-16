import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { FIGURE_MIDDLE, GROUND } from '../drawing/figure';
import type { Lettering } from '../drawing/marks';
import { createWordPen } from '../drawing/wordPen';
import { PIXELS_PER_UNIT, textureOf } from './cutOut';

const WIDTH = 120;
// Enough for the accent of a capital.
const LINE_HEIGHT = 1.25;
const JUST_IN_FRONT = 0.6;

const VIEW = { scale: PIXELS_PER_UNIT, left: 0, top: 0 };

interface Size {
  width: number;
  height: number;
}

type Word = Pick<Lettering, 'text' | 'size' | 'ink'>;
type WordSheet = Mesh<PlaneGeometry, MeshBasicMaterial>;

/** A word on a sheet of its own, so that it can be turned the right way round on an object that is not. */
export function createLettering(lettering: Lettering, fontFamily: string): WordSheet {
  const { x, y, size } = lettering;
  const word = createWordSheet(lettering, { width: WIDTH, height: size * LINE_HEIGHT }, fontFamily);
  word.position.set(x - FIGURE_MIDDLE, GROUND - y, JUST_IN_FRONT);
  return word;
}

// The paper left around a word that is cut out, as a share of its size.
const CUT_AROUND = 0.09;
const WIDEST_LETTER = 0.75;

/** A word cut out of paper, with a thin white margin around its letters. */
export function createCutWord(word: Word, fontFamily: string): WordSheet {
  const width = word.size * (word.text.length * WIDEST_LETTER + 2 * CUT_AROUND);
  const height = word.size * LINE_HEIGHT;
  const canvas = canvasFor({ width, height });
  const { writeCutOut } = createWordPen(canvas, VIEW, fontFamily);
  writeCutOut({ ...word, x: width / 2, y: height / 2 }, word.size * CUT_AROUND);

  const sheet = sheetOf(canvas, { width, height });
  sheet.material.transparent = true;
  return sheet;
}

/** A word in the middle of a white sheet. */
export function createWordSheet(word: Word, { width, height }: Size, fontFamily: string): WordSheet {
  const canvas = canvasFor({ width, height });
  createWordPen(canvas, VIEW, fontFamily).writeOnPaper({ ...word, x: width / 2, y: height / 2 });
  return sheetOf(canvas, { width, height });
}

function canvasFor({ width, height }: Size): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * PIXELS_PER_UNIT);
  canvas.height = Math.ceil(height * PIXELS_PER_UNIT);
  return canvas;
}

function sheetOf(canvas: HTMLCanvasElement, { width, height }: Size): WordSheet {
  const material = new MeshBasicMaterial({ map: textureOf(canvas), toneMapped: false });
  return new Mesh(new PlaneGeometry(width, height), material);
}
