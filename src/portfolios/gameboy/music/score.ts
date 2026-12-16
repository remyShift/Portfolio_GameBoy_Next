/** A key struck on a step of the score, and held for some. */
export interface Strike {
  key: string;
  step: number;
  steps: number;
}

const HOLD = '-';
const REST = '.';

/** Reads a part written one sign a step: a key, `-` to hold it, `.` for silence. The bars only help to read it. */
export function strikesOf(part: string): Strike[] {
  const signs = signsOf(part);
  return signs.flatMap((sign, step) =>
    sign === HOLD || sign === REST ? [] : [{ key: sign, step, steps: 1 + holdsAfter(signs, step) }],
  );
}

export function lengthOf(part: string): number {
  return signsOf(part).length;
}

function signsOf(part: string): string[] {
  return part.split(/[\s|]+/).filter((sign) => sign !== '');
}

function holdsAfter(signs: readonly string[], step: number): number {
  const following = signs.slice(step + 1);
  const end = following.findIndex((sign) => sign !== HOLD);
  return end === -1 ? following.length : end;
}
