import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Button } from '../buttons';
import type { Palette } from '../screen';
import { LOUDEST_NOTCH } from '../volumeWheel';

// Stands in for the village until it is drawn: shows what the buttons do, and nothing else.

type Box = [x: number, y: number, width: number, height: number];
type Paint = (color: string, box: Box) => void;

const WIDTH = 240;
const HEIGHT = 200;
// Each pixel of the card is a square this large, so that they stay sharp whatever the distance.
const PIXEL = 4;

const COLUMNS = 14;
const ROWS = 6;
const CELL = 16;
const FIELD = { x: 8, y: 24 };

const BUTTON_SHAPES: [Button, Box][] = [
  ['up', [36, 130, 18, 18]],
  ['left', [18, 148, 18, 18]],
  ['right', [54, 148, 18, 18]],
  ['down', [36, 166, 18, 18]],
  ['light', [113, 130, 14, 14]],
  ['select', [88, 172, 28, 10]],
  ['start', [124, 172, 28, 10]],
  ['b', [168, 156, 24, 24]],
  ['a', [200, 140, 24, 24]],
];

/** The square that the D-pad moves, one cell at a time. */
export interface Marker {
  column: number;
  row: number;
}

export const MARKER_AT_START: Marker = { column: 6, row: 3 };

interface TestCard {
  palette: Palette;
  held: readonly Button[];
  notch: number;
  marker: Marker;
}

export function markerAfter({ column, row }: Marker, button: Button): Marker {
  const across = Number(button === 'right') - Number(button === 'left');
  const down = Number(button === 'down') - Number(button === 'up');
  return { column: (column + across + COLUMNS) % COLUMNS, row: (row + down + ROWS) % ROWS };
}

/** A picture for the screen of the model, and what draws the card on it. */
export function createTestCard() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXEL;
  canvas.height = HEIGHT * PIXEL;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser draws nothing on a canvas');
  context.scale(PIXEL, PIXEL);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // As for any picture set by hand on a glTF model.
  texture.flipY = false;

  const paint = (color: string, box: Box) => {
    context.fillStyle = color;
    context.fillRect(...box);
  };
  return {
    texture,
    draw: (card: TestCard) => {
      paintSettings(paint, card);
      paintField(paint, card);
      paintButtons(paint, card);
      texture.needsUpdate = true;
    },
  };
}

function paintSettings(paint: Paint, { palette, notch }: TestCard) {
  const [darkest, , light, lightest] = palette;
  paint(lightest, [0, 0, WIDTH, HEIGHT]);
  palette.forEach((shade, index) => paint(shade, [8 + index * 16, 8, 16, 8]));
  for (let step = 0; step < LOUDEST_NOTCH; step += 1) {
    paint(step < notch ? darkest : light, [WIDTH - 8 - (LOUDEST_NOTCH - step) * 6, 8, 4, 8]);
  }
}

function paintField(paint: Paint, { palette, marker }: TestCard) {
  const [darkest, , light, lightest] = palette;
  paint(light, [FIELD.x, FIELD.y, COLUMNS * CELL, ROWS * CELL]);
  for (let cell = 0; cell < COLUMNS * ROWS; cell += 1) {
    paint(lightest, [FIELD.x + (cell % COLUMNS) * CELL + 7, FIELD.y + Math.floor(cell / COLUMNS) * CELL + 7, 2, 2]);
  }
  paint(darkest, [FIELD.x + marker.column * CELL + 2, FIELD.y + marker.row * CELL + 2, 12, 12]);
}

function paintButtons(paint: Paint, { palette, held }: TestCard) {
  const [darkest, , , lightest] = palette;
  for (const [button, box] of BUTTON_SHAPES) {
    const [x, y, width, height] = box;
    paint(darkest, box);
    if (!held.includes(button)) paint(lightest, [x + 2, y + 2, width - 4, height - 4]);
  }
}
