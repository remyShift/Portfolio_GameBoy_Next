import { describe, expect, it } from 'vitest';
import { CAMP } from './camp';
import { createLoop } from './loop';
import { frequencyOf } from './pitch';
import { lengthOf } from './score';

const SECONDS_IN_A_MINUTE = 60;

describe('the music of the console', () => {
  const loop = createLoop(CAMP);
  const notes = loop.notesBetween(0, loop.seconds);

  it('takes more than a minute to come back', () => {
    expect(loop.seconds).toBeGreaterThan(SECONDS_IN_A_MINUTE);
  });

  it.each(CAMP.sections.map((section, index) => [index + 1, Object.values(section)] as const))(
    'has no voice shorter than the others in section %i',
    (_, parts) => {
      expect(new Set(parts.map(lengthOf)).size).toBe(1);
    },
  );

  it('is written with keys and drums that the console can play', () => {
    for (const { voice, key } of notes) {
      if (voice === 'noise') expect(['kick', 'hat']).toContain(key);
      else expect(frequencyOf(key)).toBeGreaterThan(0);
    }
  });
});
