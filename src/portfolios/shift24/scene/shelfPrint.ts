import type { CanvasTexture } from 'three';
import { createChance } from './chance';
import { type Painter, print } from './painter';

const PACKS = [
  '#b9b4a8',
  '#8f2f28',
  '#e9e4d8',
  '#3f5a50',
  '#c9a56a',
  '#d8d5cd',
  '#5a5f66',
  '#a8b8b0',
  '#efeae0',
  '#70413a',
];

/** Shelves seen from afar: rows of packs that no brand has signed, in quiet colours. */
export function printShelves([width, height]: [number, number], rows: number): CanvasTexture {
  const chance = createChance(rows * width);
  return print([width, height], (painter) => {
    painter.cover('#d9dcd8');
    const rowHeight = height / rows;
    for (let row = 0; row < rows; row++) {
      painter.rect('#c3c8c4', [0, row * rowHeight, width, rowHeight * 0.22]);
      const shelf = (row + 0.88) * rowHeight;
      for (let x = 3; x < width - 6;) x = paintPacks(painter, { x, shelf, rowHeight, chance });
      painter.rect('#f7f8f6', [0, shelf, width, rowHeight * 0.12]);
      for (let x = 8; x < width; x += 42) painter.rect('#9aa19c', [x, shelf + rowHeight * 0.025, 20, rowHeight * 0.06]);
    }
  });
}

interface Row {
  x: number;
  /** Where the packs stand. */
  shelf: number;
  rowHeight: number;
  chance: ReturnType<typeof createChance>;
}

/** The same pack two to five times, side by side. Returns where the next ones start. */
function paintPacks(painter: Painter, { x: start, shelf, rowHeight, chance }: Row): number {
  const colour = PACKS[Math.floor(chance(0, PACKS.length))] ?? '#fff';
  const [wide, high] = [chance(13, 24), rowHeight * chance(0.5, 0.7)];
  const count = Math.floor(chance(2, 6));
  for (let pack = 0; pack < count; pack++) {
    const x = start + pack * wide;
    painter.rect(colour, [x, shelf - high, wide - 2, high]);
    painter.rect('rgba(255,255,255,.55)', [x + 3, shelf - high * 0.68, wide - 8, high * 0.26]);
    painter.rect('rgba(0,0,0,.16)', [x + wide - 5, shelf - high, 3, high]);
  }
  return start + count * wide + chance(1, 5);
}
