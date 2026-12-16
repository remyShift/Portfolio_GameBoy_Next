import { describe, expect, it } from 'vitest';
import { visitAfter } from './visit';

const MOMENTS = Array.from({ length: 601 }, (_, frame) => frame / 60);

describe('a visit', () => {
  it('starts with a finger on the bell, in front of a closed door', () => {
    expect(visitAfter(0, 'maximo')).toEqual({ isRinging: true, opening: 0, isOver: false });
  });

  it('goes on with a door that opens wide, once the bell has rung', () => {
    const visits = MOMENTS.map((seconds) => visitAfter(seconds, 'maximo'));

    expect(visits.some(({ isRinging, opening }) => isRinging && opening > 0)).toBe(false);
    expect(visits.some(({ opening }) => opening > 0.4 && opening < 0.6)).toBe(true);
    expect(visits.at(-1)).toEqual({ isRinging: false, opening: 1, isOver: true });
  });

  describe('at School 42', () => {
    const visits = MOMENTS.map((seconds) => visitAfter(seconds, 'school-42'));
    const timesThat = (happens: (visit: (typeof visits)[number]) => boolean) =>
      visits.filter((visit, index) => {
        const before = visits[index - 1];
        return happens(visit) && !(before && happens(before));
      }).length;

    it('rings twice, and twice the door is slammed', () => {
      expect(timesThat(({ isRinging }) => isRinging)).toBe(2);
      expect(timesThat(({ opening }) => opening > 0)).toBe(2);
    });

    it('never gets more than a glimpse, and ends in front of a closed door', () => {
      expect(Math.max(...visits.map(({ opening }) => opening))).toBeLessThan(0.4);
      expect(visits.at(-1)).toEqual({ isRinging: false, opening: 0, isOver: true });
    });

    it('slams much faster than it opens', () => {
      const changes = visits.slice(1).map(({ opening }, index) => opening - (visits[index]?.opening ?? 0));

      expect(Math.min(...changes)).toBeLessThan(-2 * Math.max(...changes));
    });
  });
});
