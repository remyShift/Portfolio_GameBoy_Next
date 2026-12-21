import type { CanvasTexture } from 'three';
import { contextOf, paint, printTexture } from '@/scene/canvases';
import type { Label } from '../label';

/** The fonts of a label, as a style sheet lists them, once they can be drawn. */
export interface LabelFonts {
  /** Narrow, for the words. */
  text: string;
  /** Black, for the name and the size. */
  figure: string;
}

const SIZE = { width: 1240, height: 620 };
const PAPER = '#fffdf8';
const INK = '#15130f';
const GREY = '#6b655b';
const MARGIN = 46;
// Where the column of the size and the barcode starts.
const COLUMN = 872;
const LINES_OF_THE_LINE = 3;

/** Printed like the label of a pair of sneakers: what the project is on the left, its size and its barcode on the right. */
export function printSticker(label: Label, fonts: LabelFonts): CanvasTexture {
  return printTexture(SIZE, (canvas) => {
    paint(canvas, PAPER);
    const pen = createPen(canvas, fonts);
    writeWhatItIs(pen, label);
    writeItsSize(pen, label);
    drawBarcode(canvas, { bars: label.bars, x: COLUMN + 42, y: 300, width: SIZE.width - COLUMN - 84, height: 210 });
  });
}

type Pen = ReturnType<typeof createPen>;

function createPen(canvas: HTMLCanvasElement, fonts: LabelFonts) {
  const context = contextOf(canvas);
  context.textBaseline = 'alphabetic';

  return {
    /** Narrow, squeezed to fit a width. Why a width at all: Chrome writes nothing with an infinite one. */
    write: (text: string, { x, y, size, isBold = false, colour = INK, width = SIZE.width }: Writing) => {
      context.font = `${isBold ? 700 : 500} ${size}px ${fonts.text}`;
      context.fillStyle = colour;
      context.fillText(text, x, y, width);
    },
    /** Black, as large as fits in a width. */
    writeLarge: (text: string, { x, y, size, width = Infinity }: Writing) => {
      let fitting = size;
      context.font = `${fitting}px ${fonts.figure}`;
      while (context.measureText(text).width > width && fitting > 1) {
        fitting -= 4;
        context.font = `${fitting}px ${fonts.figure}`;
      }
      context.fillStyle = INK;
      context.fillText(text, x, y);
    },
    /** Cuts a text into lines no wider than this. */
    linesOf: (text: string, { size, width }: { size: number; width: number }): string[] => {
      context.font = `500 ${size}px ${fonts.text}`;
      return text.split(' ').reduce<string[]>((lines, word) => {
        const last = lines.at(-1);
        const longer = last === undefined ? word : `${last} ${word}`;
        if (last === undefined || context.measureText(longer).width <= width) return [...lines.slice(0, -1), longer];
        return [...lines, word];
      }, []);
    },
    rule: (x: number, y: number, size: { width: number; height: number }) =>
      paint(canvas, INK, { x, y, width: size.width, height: size.height }),
  };
}

interface Writing {
  x: number;
  y: number;
  size: number;
  isBold?: boolean;
  colour?: string;
  width?: number;
}

function writeWhatItIs(pen: Pen, { name, line, colourway, captions }: Label) {
  const width = COLUMN - MARGIN - 40;
  pen.writeLarge(name, { x: MARGIN - 4, y: 148, size: 132, width });
  const lines = pen.linesOf(line, { size: 61, width: width - 6 }).slice(0, LINES_OF_THE_LINE);
  lines.forEach((text, index) => pen.write(text, { x: MARGIN, y: 246 + index * 68, size: 61 }));
  pen.rule(MARGIN, SIZE.height - 142, { width, height: 4 });
  pen.write(captions.colourway, { x: MARGIN, y: SIZE.height - 88, size: 40, colour: GREY });
  pen.write(colourway, { x: MARGIN, y: SIZE.height - 36, size: 48, isBold: true, width: width - 6 });
}

function writeItsSize(pen: Pen, { size, reference, captions }: Label) {
  const width = SIZE.width - COLUMN - 84;
  pen.rule(COLUMN, 0, { width: 5, height: SIZE.height });
  pen.write(captions.size, { x: COLUMN + 42, y: 66, size: 40, colour: GREY });
  pen.writeLarge(size, { x: COLUMN + 38, y: 222, size: 190, width });
  pen.write(reference, { x: COLUMN + 42, y: SIZE.height - 48, size: 42, width });
}

interface Barcode {
  bars: readonly number[];
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Bars and spaces, as wide as the label says, across the whole width. */
export function drawBarcode(canvas: HTMLCanvasElement, { bars, x, y, width, height }: Barcode) {
  const thinnest = width / bars.reduce((total, bar) => total + bar, 0);
  let left = x;
  for (const [index, bar] of bars.entries()) {
    if (index % 2 === 0) paint(canvas, INK, { x: left, y, width: bar * thinnest, height });
    left += bar * thinnest;
  }
}
