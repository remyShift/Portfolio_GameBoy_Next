import type { Mark } from './marks';

export interface Place {
  x: number;
  y: number;
  /** In radians, clockwise. */
  turn: number;
}

/** Moves and turns a path made of absolute points, from the origin it was drawn around. */
export function placeAt({ x, y, turn }: Place, path: string): string {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, across: string, down: string) => {
    const [right, below] = [Number(across), Number(down)];
    return `${(x + right * cos - below * sin).toFixed(1)} ${(y + right * sin + below * cos).toFixed(1)}`;
  });
}

/** The same drawing somewhere else on the sheet. */
export function placeMarks(marks: readonly Mark[], place: Place): Mark[] {
  return marks.map((mark) => ({ ...mark, path: placeAt(place, mark.path) }));
}

// How far the handles of a curve go to draw a quarter of a circle.
const ROUNDNESS = 0.5523;

interface Oval {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ovalPath({ x, y, width, height }: Oval): string {
  const [across, down] = [width / 2, height / 2];
  const [left, right, top, bottom] = [x - across, x + across, y - down, y + down];
  const [reachAcross, reachDown] = [across * ROUNDNESS, down * ROUNDNESS];
  return [
    `M${x} ${top}`,
    `C${x + reachAcross} ${top} ${right} ${y - reachDown} ${right} ${y}`,
    `C${right} ${y + reachDown} ${x + reachAcross} ${bottom} ${x} ${bottom}`,
    `C${x - reachAcross} ${bottom} ${left} ${y + reachDown} ${left} ${y}`,
    `C${left} ${y - reachDown} ${x - reachAcross} ${top} ${x} ${top} Z`,
  ].join(' ');
}
