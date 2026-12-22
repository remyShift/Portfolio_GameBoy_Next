import { describe, expect, it } from 'vitest';
import { createLoop } from '@/lib/music/loop';
import { lengthOf } from '@/lib/music/score';
import { NIGHT_SHIFT } from './nightShift';

const SECONDS_IN_A_MINUTE = 60;
const STEPS_IN_A_BAR = 12;
// The five notes of a Korean mode, pyeongjo, from G.
const PYEONGJO = ['G', 'A', 'C', 'D', 'E'];

describe('the music of the shop', () => {
  const loop = createLoop(NIGHT_SHIFT);
  const notes = loop.notesBetween(0, loop.seconds);

  it('takes more than a minute to come back', () => {
    expect(loop.seconds).toBeGreaterThan(SECONDS_IN_A_MINUTE);
  });

  it.each(NIGHT_SHIFT.sections.map((section, index) => [index + 1, Object.values(section)] as const))(
    'has voices of the same number of whole bars in section %i',
    (_, parts) => {
      const [length = 0, ...others] = new Set(parts.map(lengthOf));
      expect(others).toEqual([]);
      expect(length % STEPS_IN_A_BAR).toBe(0);
    },
  );

  it('is written in a Korean mode, for a zither and a drum', () => {
    for (const { voice, key } of notes) {
      if (voice === 'drum') expect(['kung', 'deok']).toContain(key);
      else expect(PYEONGJO).toContain(key.slice(0, -1));
    }
  });
});
