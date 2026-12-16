import { describe, expect, it } from 'vitest';
import { type Visit, visitAfter } from './visit';

const MOMENTS = Array.from({ length: 601 }, (_, frame) => frame / 60);

describe('a visit', () => {
  it('starts with a finger on the bell, in front of a closed door', () => {
    expect(visitAfter(0, 'maximo')).toMatchObject({ isRinging: true, opening: 0, isOver: false });
  });

  it('goes on with a door that opens wide, once the bell has rung', () => {
    const visits = MOMENTS.map((seconds) => visitAfter(seconds, 'maximo'));

    expect(visits.some(({ isRinging, opening }) => isRinging && opening > 0)).toBe(false);
    expect(visits.some(({ opening }) => opening > 0.4 && opening < 0.6)).toBe(true);
    expect(visits.at(-1)).toMatchObject({ isRinging: false, opening: 1, isOver: true });
  });

  it('brings the visitor closer as the door opens', () => {
    const visits = MOMENTS.map((seconds) => visitAfter(seconds, 'maximo'));

    expect(visits.every(({ closeness, opening }) => closeness === opening)).toBe(true);
  });

  it('is never refused where the door opens', () => {
    expect(MOMENTS.every((seconds) => visitAfter(seconds, 'maximo').refusals === 0)).toBe(true);
  });

  describe('at School 42', () => {
    const visits = MOMENTS.map((seconds) => visitAfter(seconds, 'school-42'));
    const timesThat = (happens: (visit: (typeof visits)[number]) => boolean) =>
      visits.filter((visit, index) => {
        const before = visits[index - 1];
        return happens(visit) && !(before && happens(before));
      }).length;

    it('rings once, and twice the door is slammed', () => {
      expect(timesThat(({ isRinging }) => isRinging)).toBe(1);
      expect(timesThat(({ opening }) => opening > 0)).toBe(2);
    });

    it('gets the second no right after the first, before anybody thinks that it is over', () => {
      const [first = 0, second = 0] = [1, 2].map((count) => visits.findIndex(({ refusals }) => refusals === count));

      expect((second - first) / 60).toBeLessThan(1);
    });

    it('never gets more than a glimpse, and ends in front of a closed door', () => {
      expect(Math.max(...visits.map(({ opening }) => opening))).toBeLessThan(0.4);
      expect(visits.at(-1)).toMatchObject({ isRinging: false, opening: 0, isOver: true });
    });

    it('hears a no each time the door is slammed', () => {
      const momentsWhen = (happens: (now: Visit, before: Visit) => boolean) =>
        visits.flatMap((visit, moment) => (happens(visit, visits[moment - 1] ?? visit) ? [moment] : []));
      const slams = momentsWhen((now, before) => now.opening === 0 && before.opening > 0);
      const refusals = momentsWhen((now, before) => now.refusals === before.refusals + 1);

      expect(refusals).toHaveLength(2);
      // On the same frame, or on the next one.
      expect(refusals.map((moment, index) => moment - (slams[index] ?? 0)).every((late) => late <= 1)).toBe(true);
      expect(visits.at(-1)?.refusals).toBe(2);
    });

    it('is shaken by each slam, less and less', () => {
      const jolts = visits.map(({ jolt }) => jolt);
      const starts = jolts.flatMap((jolt, moment) => (jolt > (jolts[moment - 1] ?? 0) ? [jolt] : []));

      expect(starts).toHaveLength(2);
      expect(Math.min(...starts)).toBeGreaterThan(0.9);
      expect(jolts.at(-1)).toBe(0);
    });

    it('brings the visitor closer once everything was said, and not before', () => {
      const whileItHappens = visits.filter(({ refusals, jolt }) => refusals < 2 || jolt > 0);

      expect(Math.max(...whileItHappens.map(({ closeness }) => closeness))).toBeLessThan(0.4);
      expect(visits.at(-1)).toMatchObject({ closeness: 1, isOver: true });
    });

    it('slams much faster than it opens', () => {
      const changes = visits.slice(1).map(({ opening }, index) => opening - (visits[index]?.opening ?? 0));

      expect(Math.min(...changes)).toBeLessThan(-2 * Math.max(...changes));
    });
  });
});
