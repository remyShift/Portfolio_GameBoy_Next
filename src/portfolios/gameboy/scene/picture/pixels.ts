// The screen is drawn as a grid of large pixels: every measure here is in those.
export const SCREEN_WIDTH = 240;
export const SCREEN_HEIGHT = 200;
export const LETTER = 8;

export type Box = readonly [x: number, y: number, width: number, height: number];
export type Point = readonly [x: number, y: number];
/** A rounded box of a drawing, placed from the bottom middle of the whole. */
export type Shape = readonly [...Box, color: string, corner?: number];

interface Writing {
  color: string;
  align?: CanvasTextAlign;
}

export type Pixels = ReturnType<typeof createPixels>;
type Fill = (color: string, box: Box) => void;

export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser draws nothing on a canvas');
  return context;
}

/** Draws shapes without smoothing their edges, as an old console would. */
export function createPixels(canvas: HTMLCanvasElement) {
  const context = contextOf(canvas);
  const fill: Fill = (color, [x, y, width, height]) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  };
  const write = (text: string, [x, y]: Point, { color, align = 'left' }: Writing) => {
    context.textAlign = align;
    context.textBaseline = 'top';
    context.fillStyle = color;
    context.fillText(text, Math.round(x), Math.round(y));
  };

  return { fill, write, ...createShapes(fill) };
}

function createShapes(fill: Fill) {
  const rounded = (color: string, [x, y, width, height]: Box, corner = 0) => {
    for (let row = 0; row < corner; row += 1) {
      const inset = corner - row;
      fill(color, [x + inset, y + row, width - 2 * inset, 1]);
      fill(color, [x + inset, y + height - 1 - row, width - 2 * inset, 1]);
    }
    fill(color, [x, y + corner, width, height - 2 * corner]);
  };
  const polygon = (color: string, points: readonly Point[]) => {
    const heights = points.map(([, y]) => y);
    for (let row = Math.floor(Math.min(...heights)); row < Math.max(...heights); row += 1) {
      for (const [start, end] of spansAt(points, row + 0.5)) fill(color, [start, row, end - start, 1]);
    }
  };
  const oval = (color: string, [x, y]: Point, [radiusX, radiusY]: Point) => {
    for (let row = -radiusY; row < radiusY; row += 1) {
      const half = Math.round(radiusX * Math.sqrt(1 - ((row + 0.5) / radiusY) ** 2));
      fill(color, [Math.round(x) - half, Math.round(y) + row, half * 2, 1]);
    }
  };
  /** Shapes that share one outline, like a character. */
  const figure = (outline: string, [x, y]: Point, shapes: readonly Shape[]) => {
    for (const [left, top, width, height, , corner] of shapes) {
      rounded(outline, [x + left - 1, y + top - 1, width + 2, height + 2], corner);
    }
    for (const [left, top, width, height, color, corner] of shapes) {
      rounded(color, [x + left, y + top, width, height], corner);
    }
  };

  return { rounded, polygon, oval, figure };
}

/** Where a row crosses a polygon: from one edge to the next, then out again. */
function spansAt(points: readonly Point[], row: number): Point[] {
  const crossings = points
    .flatMap(([x, y], index) => {
      const [nextX, nextY] = points[(index + 1) % points.length] ?? [x, y];
      return y <= row === nextY <= row ? [] : [Math.round(x + ((row - y) / (nextY - y)) * (nextX - x))];
    })
    .toSorted((one, other) => one - other);
  return crossings.flatMap((start, index) => (index % 2 ? [] : [[start, crossings[index + 1] ?? start] as const]));
}

/** Between 0 and 1, always the same for the same seed: the mountain never changes between two visits. */
export function noiseAt(seed: number): number {
  const wave = Math.sin(seed * 127.1) * 43758.5453;
  return wave - Math.floor(wave);
}
