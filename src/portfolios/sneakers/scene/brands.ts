import type { ProjectId } from '@/content/facts';
import { contextOf } from '@/scene/canvases';

/** What a box wears: a project, or the empty box of the visitor. */
export type Brand = ProjectId | 'empty-box';

/** The name of a brand as its logo writes it. */
export interface Mark {
  text: string;
  /** As a style sheet lists the fonts, once they can be drawn. */
  families: string;
  weight: number;
  /** Leans the letters forward, as a part of their height. */
  slant?: number;
}

/** Where to draw, in the pixels of a canvas. */
export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Writes a mark as large as a frame allows, in its middle. */
export function drawMark(canvas: HTMLCanvasElement, mark: Mark, { colour, ...frame }: Frame & { colour: string }) {
  const { text, families, weight, slant = 0 } = mark;
  const context = contextOf(canvas);
  const fontAt = (size: number) => `${weight} ${size}px ${families}`;
  context.save();
  context.textBaseline = 'alphabetic';
  context.textAlign = 'left';
  context.font = fontAt(100);
  const measure = context.measureText(text);
  const width = measure.actualBoundingBoxRight + measure.actualBoundingBoxLeft;
  const height = measure.actualBoundingBoxAscent + measure.actualBoundingBoxDescent;
  const scale = Math.min(frame.width / width, frame.height / height);
  context.font = fontAt(100 * scale);
  context.fillStyle = colour;
  context.translate(frame.x + frame.width / 2, frame.y + frame.height / 2);
  context.transform(1, 0, slant, 1, 0, 0);
  const left = (-width / 2 + measure.actualBoundingBoxLeft) * scale;
  context.fillText(text, left, (measure.actualBoundingBoxAscent - height / 2) * scale);
  context.restore();
}

interface Sheet {
  width: number;
  height: number;
  /** A tenth of the height: the size of what a pattern repeats. */
  unit: number;
}

/** A pattern for each brand: the thickness of its lines, in units, and what it draws with them. */
const PATTERNS: Record<Brand, { lines: number; draw: (context: CanvasRenderingContext2D, sheet: Sheet) => void }> = {
  // The lines of an index card.
  kasten: { lines: 0.12, draw: drawIndexCard },
  'e-commerce': { lines: 0, draw: drawBubbles },
  kicksfolio: { lines: 0, draw: drawStripes },
  'drumn-learn': { lines: 0, draw: drawPads },
  enigma: { lines: 0, draw: drawPixels },
  // The line along which to cut.
  'empty-box': {
    lines: 0.16,
    draw: (context, { width, height, unit }) => {
      context.setLineDash([unit, unit * 0.7]);
      context.strokeRect(unit, unit, width - 2 * unit, height - 2 * unit);
    },
  },
};

/** Faint, as a print on cardboard. Over the whole canvas, unless it is turned and its sides are swapped. */
export function drawPattern(
  canvas: HTMLCanvasElement,
  brand: Brand,
  { ink, isTurned = false }: { ink: string; isTurned?: boolean },
) {
  const [width, height] = isTurned ? [canvas.height, canvas.width] : [canvas.width, canvas.height];
  const { lines, draw } = PATTERNS[brand];
  const context = contextOf(canvas);
  const unit = height / 10;
  context.save();
  context.fillStyle = ink;
  context.strokeStyle = ink;
  context.lineWidth = lines * unit;
  context.globalAlpha = brand === 'empty-box' ? 0.12 : 0.2;
  draw(context, { width, height, unit });
  context.restore();
}

function drawIndexCard(context: CanvasRenderingContext2D, { width, height, unit }: Sheet) {
  context.beginPath();
  for (let y = unit; y < height; y += unit) {
    context.moveTo(0, y);
    context.lineTo(width, y);
  }
  context.moveTo(width * 0.12, 0);
  context.lineTo(width * 0.12, height);
  context.stroke();
}

/** Of soap. */
function drawBubbles(context: CanvasRenderingContext2D, { width, height, unit }: Sheet) {
  for (let bubble = 0; bubble < 26; bubble += 1) {
    context.beginPath();
    const [x, y] = [((bubble * 137.5 * unit) / 7) % width, ((bubble * 61.3 * unit) / 4) % height];
    context.arc(x, y, unit * (0.35 + (bubble % 4) * 0.4), 0, 2 * Math.PI);
    context.fill();
  }
}

/** Of a sneaker. */
function drawStripes(context: CanvasRenderingContext2D, { width, height, unit }: Sheet) {
  for (let x = -height; x < width + height; x += unit * 3) {
    context.beginPath();
    context.moveTo(x, height);
    context.lineTo(x + height * 0.6, 0);
    context.lineTo(x + height * 0.6 + unit * 1.3, 0);
    context.lineTo(x + unit * 1.3, height);
    context.fill();
  }
}

/** Of a drum machine, some of them lit. */
function drawPads(context: CanvasRenderingContext2D, { width, unit }: Sheet) {
  const isLit = (column: number, row: number) => (column * 3 + row * 5 + column * row) % 4 < 2;
  for (const { column, row } of cellsOf({ columns: width / (unit * 2), rows: 5 }).filter(({ column, row }) =>
    isLit(column, row),
  )) {
    context.beginPath();
    context.roundRect(column * unit * 2 + unit * 0.2, row * unit * 2 + unit * 0.2, unit * 1.6, unit * 1.6, unit * 0.3);
    context.fill();
  }
}

/** Of a game of old, more of them towards the ground. */
function drawPixels(context: CanvasRenderingContext2D, { width, unit }: Sheet) {
  const isLit = (column: number, row: number) => (column * 7 + row * 13 + column * row * 3) % 5 < (row > 6 ? 3 : 1);
  for (const { column, row } of cellsOf({ columns: width / unit, rows: 10 }).filter(({ column, row }) =>
    isLit(column, row),
  ))
    context.fillRect(column * unit, row * unit, unit, unit);
}

function cellsOf({ columns, rows }: { columns: number; rows: number }) {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: Math.ceil(columns) }, (__, column) => ({ column, row })),
  ).flat();
}
