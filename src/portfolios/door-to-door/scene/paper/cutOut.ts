import { type BufferGeometry, CanvasTexture, SRGBColorSpace } from 'three';
import { type Sheet, traceOutline } from '@/portfolios/door-to-door/paper/outline';
import type { Box } from '../drawing/figure';
import type { Mark } from '../drawing/marks';
import { createPen, reachOf } from '../drawing/pen';
import { extrudePaper } from './extrudePaper';

/** A drawing cut out of a sheet of paper. */
export interface Cutout {
  geometry: BufferGeometry;
  drawing: CanvasTexture;
}

// Sharp enough for a figure as high as the screen of a phone.
export const PIXELS_PER_UNIT = 3;
const HALF_OPAQUE = 127;
// In units of the figure: less than what the eye sees on the white margin.
const TOLERANCE = 0.35;

/** Draws the marks on a sheet of their size, and cuts it along their margin. */
export function cutOut(marks: readonly Mark[]): Cutout {
  const box = boxAround(marks);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(box.width * PIXELS_PER_UNIT);
  canvas.height = Math.ceil(box.height * PIXELS_PER_UNIT);

  const pen = createPen(canvas, { scale: PIXELS_PER_UNIT, left: box.left, top: box.top });
  pen.drawPiece(marks);
  const outline = traceOutline(inkOf(canvas, pen.readPixels()), TOLERANCE * PIXELS_PER_UNIT).map(({ x, y }) => ({
    x: box.left + x / PIXELS_PER_UNIT,
    y: box.top + y / PIXELS_PER_UNIT,
  }));
  // Why: the paper is white where nothing is drawn, so that no dark fringe shows along the cut.
  pen.whiten();

  return { geometry: extrudePaper(outline, box), drawing: textureOf(canvas) };
}

export function textureOf(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // Seen almost from the side while the character turns.
  texture.anisotropy = 4;
  return texture;
}

function inkOf({ width, height }: HTMLCanvasElement, channels: Uint8ClampedArray): Sheet {
  const isInside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height;
  return {
    width,
    height,
    isInked: (x, y) => isInside(x, y) && (channels[(y * width + x) * 4 + 3] ?? 0) > HALF_OPAQUE,
  };
}

/** Why: the control points of a curve go at least as far as the curve. */
function boxAround(marks: readonly Mark[]): Box {
  const edges = marks.flatMap((mark) => {
    const reach = reachOf(mark);
    return [...mark.path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({
      left: Number(x) - reach,
      right: Number(x) + reach,
      top: Number(y) - reach,
      bottom: Number(y) + reach,
    }));
  });
  const left = Math.floor(Math.min(...edges.map((edge) => edge.left)));
  const top = Math.floor(Math.min(...edges.map((edge) => edge.top)));
  return {
    left,
    top,
    width: Math.ceil(Math.max(...edges.map(({ right }) => right))) - left,
    height: Math.ceil(Math.max(...edges.map(({ bottom }) => bottom))) - top,
  };
}
