import { describe, expect, it } from 'vitest';
import { createLoop, type Tune } from './loop';

const TUNE: Tune<'pulse1' | 'noise'> = {
  secondsPerStep: 0.5,
  sections: [{ pulse1: 'E4 - G4 .' }, { pulse1: '. B4 - -', noise: 'hat . . hat' }],
};

describe('the loop', () => {
  it('lasts as long as its sections, one after the other', () => {
    expect(createLoop(TUNE).seconds).toBe(4);
  });

  it('plays each note at its time, for as long as it is held', () => {
    expect(createLoop(TUNE).notesBetween(0, 2)).toEqual([
      { voice: 'pulse1', key: 'E4', startsAt: 0, seconds: 1 },
      { voice: 'pulse1', key: 'G4', startsAt: 1, seconds: 0.5 },
    ]);
  });

  it('plays the voices of a section together, after the section before', () => {
    expect(createLoop(TUNE).notesBetween(2, 4)).toEqual([
      { voice: 'noise', key: 'hat', startsAt: 2, seconds: 0.5 },
      { voice: 'pulse1', key: 'B4', startsAt: 2.5, seconds: 1.5 },
      { voice: 'noise', key: 'hat', startsAt: 3.5, seconds: 0.5 },
    ]);
  });

  it('begins again as soon as it ends', () => {
    const loop = createLoop(TUNE);
    expect(loop.notesBetween(3.5, 5)).toEqual([
      { voice: 'noise', key: 'hat', startsAt: 3.5, seconds: 0.5 },
      { voice: 'pulse1', key: 'E4', startsAt: 4, seconds: 1 },
    ]);
    expect(loop.notesBetween(401, 402)).toEqual([{ voice: 'pulse1', key: 'G4', startsAt: 401, seconds: 0.5 }]);
  });

  it('neither skips nor repeats a note when it is asked for little by little', () => {
    const loop = createLoop(TUNE);
    const moments = Array.from({ length: 41 }, (_, index) => index * 0.3);
    const played = moments.slice(1).flatMap((until, index) => loop.notesBetween(moments[index] ?? 0, until));
    expect(played).toEqual(loop.notesBetween(0, 12));
    expect(played).toHaveLength(15);
  });
});
