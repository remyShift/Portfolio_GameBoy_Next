import { describe, expect, it } from 'vitest';
import { createLoop } from './loop';
import { createPlayhead, SECONDS_AHEAD } from './playhead';

// One note a second, for four seconds.
const LOOP = createLoop({ secondsPerStep: 1, sections: [{ pulse1: 'C4 D4 E4 F4' }] });

describe('the playhead', () => {
  it('hands over the notes a little ahead of time', () => {
    const startTimes = createPlayhead(LOOP)
      .moveTo(0)
      .map(({ startsAt }) => startsAt);

    expect(startTimes).toContain(0);
    expect(Math.max(...startTimes)).toBeLessThan(SECONDS_AHEAD);
  });

  it('hands over each note once, whatever the pace, from one round to the next', () => {
    const playhead = createPlayhead(LOOP);
    const moments = [0, 0.4, 0.7, 1.9, 2, 3.3, 4.1, 5, 6.2, 7.4];

    const notes = moments.flatMap(playhead.moveTo);

    expect(notes).toEqual(LOOP.notesBetween(0, 7.4 + SECONDS_AHEAD));
  });

  it('skips what it is too late to play, instead of playing it all at once', () => {
    const playhead = createPlayhead(LOOP);
    playhead.moveTo(0);

    const notes = playhead.moveTo(20.5);

    expect(notes).toEqual(LOOP.notesBetween(20.5, 20.5 + SECONDS_AHEAD));
  });
});
