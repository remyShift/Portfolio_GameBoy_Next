/** The three colours of the world, and no other. */
export const INK = '#111111';
export const PAPER = '#ffffff';
export const ACCENT = '#ff8a00';

export type Tint = typeof INK | typeof PAPER | typeof ACCENT;

/** An outline drawn with a thick pen, and what fills it. */
interface Shape {
  path: string;
  fill?: Tint;
  /** How thick the pen is. Nothing is drawn around the shape without it. */
  line?: number;
  ink?: Tint;
}

/** An arm or a leg: a line as thick as the limb, drawn inside a thicker one. */
interface Limb {
  path: string;
  thickness: number;
  fill: Tint;
  /** The colour around it, for a dark sleeve over a dark sweater. */
  ink?: Tint;
}

/** What the pen draws, in the units of the figure: 300 wide and 520 high, with y going down. */
export type Mark = Shape | Limb;

const LIMB_LINE = 4.5;

/** The two strokes of a limb, or the one of a shape. */
export function strokesOf(mark: Mark): { width: number; tint: Tint }[] {
  const ink = mark.ink ?? INK;
  if (!('thickness' in mark)) return mark.line ? [{ width: mark.line, tint: ink }] : [];
  return [
    { width: mark.thickness + LIMB_LINE * 2, tint: ink },
    { width: mark.thickness, tint: mark.fill },
  ];
}

/** A word on an object. It stays readable when the character turns the other way. */
export interface Lettering {
  text: string;
  /** Its middle. */
  x: number;
  y: number;
  size: number;
  ink: Tint;
}
