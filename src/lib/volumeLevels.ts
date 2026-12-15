export const MAX_LEVEL = 5;

export function volumeAt(level: number): number {
  return level / MAX_LEVEL;
}

export function levelOf(volume: number): number {
  return Math.round(volume * MAX_LEVEL);
}
