interface IconPixel {
  x: number;
  y: number;
  /** The pointer and the hub of the wheel, in a colour of their own. */
  isBright: boolean;
}

/** The wheel of fortune that leads to the other portfolios. Each portfolio draws the same one in its own way (ADR 0002). */
const WHEEL = [
  '...rrrrr...',
  '....rrr....',
  '..##.r.##..',
  '.#...#...#.',
  '#.#..#..#.#',
  '#..#.#.#..#',
  '#####r#####',
  '#..#.#.#..#',
  '#.#..#..#.#',
  '.#...#...#.',
  '..#######..',
  '....###....',
  '..#######..',
];

export const WHEEL_ICON_WIDTH = WHEEL[0]?.length ?? 0;
export const WHEEL_ICON_HEIGHT = WHEEL.length;
export const WHEEL_ICON: readonly IconPixel[] = WHEEL.flatMap((row, y) =>
  [...row].flatMap((mark, x) => (mark === '.' ? [] : [{ x, y, isBright: mark === 'r' }])),
);
