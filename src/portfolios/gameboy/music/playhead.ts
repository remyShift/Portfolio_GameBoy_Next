import type { Loop, Note } from './loop';

// Long enough for the timers of a busy page, which are often late.
export const SECONDS_AHEAD = 1.5;

export interface Playhead {
  /** The notes to prepare when `elapsed` seconds of music have passed, those already handed over left out. */
  moveTo: (elapsed: number) => Note[];
}

/** Goes through the loop, round after round. */
export function createPlayhead(loop: Loop): Playhead {
  let readUntil = 0;

  return {
    moveTo: (elapsed) => {
      const from = Math.max(readUntil, elapsed);
      readUntil = elapsed + SECONDS_AHEAD;
      return loop.notesBetween(from, readUntil);
    },
  };
}
