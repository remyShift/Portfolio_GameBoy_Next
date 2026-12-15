import { describe, expect, it } from 'vitest';
import { MAX_LEVEL, levelOf, volumeAt } from './volumeLevels';

describe('volume levels', () => {
  it('goes from silent to full in five steps', () => {
    expect(MAX_LEVEL).toBe(5);
    expect(volumeAt(0)).toBe(0);
    expect(volumeAt(MAX_LEVEL)).toBe(1);
  });

  it.each([0, 1, 2, 3, 4, 5])('finds level %i again from the volume it gives', (level) => {
    expect(levelOf(volumeAt(level))).toBe(level);
  });

  it('shows a volume between two levels at the nearest one', () => {
    expect(levelOf(0.65)).toBe(3);
  });
});
