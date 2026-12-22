import { lengthOf, type Strike, strikesOf } from './score';

/** What each voice plays at the same time, one key at a time. A voice left out is silent. */
export type Section<Voice extends string> = Readonly<Partial<Record<Voice, string>>>;

export interface Tune<Voice extends string> {
  secondsPerStep: number;
  sections: readonly Section<Voice>[];
}

/** In seconds since the music began. */
export interface Note<Voice extends string> {
  voice: Voice;
  key: string;
  startsAt: number;
  seconds: number;
}

export interface Loop<Voice extends string> {
  seconds: number;
  /** The notes that start from `from`, and before `until`. */
  notesBetween: (from: number, until: number) => Note<Voice>[];
}

export function createLoop<Voice extends string>({ secondsPerStep, sections }: Tune<Voice>): Loop<Voice> {
  const seconds = sections.reduce((total, section) => total + stepsOf(section), 0) * secondsPerStep;
  const notes = notesOf(sections)
    .map(({ voice, key, step, steps }) => ({
      voice,
      key,
      startsAt: step * secondsPerStep,
      seconds: steps * secondsPerStep,
    }))
    .toSorted((one, other) => one.startsAt - other.startsAt);

  return {
    seconds,
    notesBetween: (from, until) => {
      const firstRound = Math.floor(from / seconds);
      const rounds = Math.ceil(until / seconds) - firstRound;
      return Array.from({ length: rounds }, (_, index) => (firstRound + index) * seconds)
        .flatMap((start) => notes.map((note) => ({ ...note, startsAt: start + note.startsAt })))
        .filter(({ startsAt }) => startsAt >= from && startsAt < until);
    },
  };
}

type PlacedStrike<Voice extends string> = Strike & { voice: Voice };

function notesOf<Voice extends string>(sections: readonly Section<Voice>[]): PlacedStrike<Voice>[] {
  let firstStep = 0;
  return sections.flatMap((section) => {
    const start = firstStep;
    firstStep += stepsOf(section);
    return partsOf(section).flatMap(([voice, part]) =>
      strikesOf(part).map((strike) => ({ ...strike, voice, step: start + strike.step })),
    );
  });
}

function stepsOf<Voice extends string>(section: Section<Voice>): number {
  return Math.max(...partsOf(section).map(([, part]) => lengthOf(part)));
}

function partsOf<Voice extends string>(section: Section<Voice>) {
  // Why: TypeScript widens the keys of an object to any string.
  return Object.entries(section) as [Voice, string][];
}
