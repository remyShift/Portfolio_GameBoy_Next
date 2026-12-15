import { WHITE } from './colors';
import { paintLandmark } from './landmarks';
import { contextOf, createPixels } from './pixels';

const WIDTH = 66;
const HEIGHT = 40;
const PIXEL = 10;

/** The shop of the mountain, in place of a picture: nothing may tell who the client is. */
export function paintShop(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXEL;
  canvas.height = HEIGHT * PIXEL;
  contextOf(canvas).scale(PIXEL, PIXEL);
  const pixels = createPixels(canvas);

  pixels.fill('#8fc3e6', [0, 0, WIDTH, HEIGHT]);
  pixels.rounded(WHITE, [5, 7, 11, 4], 1);
  pixels.rounded(WHITE, [51, 11, 10, 4], 1);
  pixels.fill('#e7d3b1', [0, 33, WIDTH, 7]);
  pixels.fill('#c9ae84', [0, 33, WIDTH, 1]);
  paintLandmark(pixels, 'e-commerce', [WIDTH / 2, 35]);
  return canvas;
}
