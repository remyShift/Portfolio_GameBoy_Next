import { describe, expect, it } from 'vitest';
import { traceOutline } from './outline';

/** A sheet drawn with characters: `#` is inked, anything else is empty. */
function sheetOf(...rows: string[]) {
  return { width: rows[0]?.length ?? 0, height: rows.length, isInked: (x: number, y: number) => rows[y]?.[x] === '#' };
}

describe('traceOutline', () => {
  it('goes around a drawing by its corners', () => {
    expect(traceOutline(sheetOf('....', '.##.', '.##.', '....'), 0)).toEqual([
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 },
    ]);
  });

  it('follows the hollows', () => {
    expect(traceOutline(sheetOf('#.', '##'), 0)).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 0, y: 2 },
    ]);
  });

  it('closes the holes: the paper inside is kept', () => {
    expect(traceOutline(sheetOf('###', '#.#', '###'), 0)).toHaveLength(4);
  });

  it('goes around parts that touch by a corner', () => {
    expect(traceOutline(sheetOf('#.', '.#'), 0)).toHaveLength(8);
  });

  it('cuts through the steps of a slanted line', () => {
    const staircase = sheetOf('#....', '##...', '###..', '####.', '#####');

    expect(traceOutline(staircase, 0).length).toBeGreaterThan(8);
    expect(traceOutline(staircase, 1).length).toBeLessThanOrEqual(5);
  });

  it('finds nothing on an empty sheet', () => {
    expect(traceOutline(sheetOf('..', '..'), 0)).toEqual([]);
  });
});
