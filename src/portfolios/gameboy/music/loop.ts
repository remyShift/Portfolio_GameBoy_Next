import { lengthOf, type Strike, strikesOf } from './score';

export const VOICES = ['pulse1', 'pulse2', 'wave', 'noise'] as const;
/** The four voices of the console. Each plays one key at a time. */
export type Voice = (typeof VOICES)[number];

/** What each voice plays at the same time. A voice left out is silent. */
export type Section = Readonly<Partial<Record<Voice, string>>>;

export interface Tune {
  secondsPerStep: number;
  sections: readonly Section[];
}

/** In seconds since the music began. */
export interface Note {
  voice: Voice;
  key: string;
  startsAt: number;
  seconds: number;
}

export interface Loop {
  seconds: number;
  /** The notes that start from `from`, and before `until`. */
  notesBetween: (from: number, until: number) => Note[];
}

export function createLoop({ secondsPerStep, sections }: Tune): Loop {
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

type PlacedStrike = Strike & { voice: Voice };

function notesOf(sections: readonly Section[]): PlacedStrike[] {
  let firstStep = 0;
  return sections.flatMap((section) => {
    const start = firstStep;
    firstStep += stepsOf(section);
    return VOICES.flatMap((voice) =>
      strikesOf(section[voice] ?? '').map((strike) => ({ ...strike, voice, step: start + strike.step })),
    );
  });
}

function stepsOf(section: Section): number {
  return Math.max(...Object.values(section).map(lengthOf));
}
