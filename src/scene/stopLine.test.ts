import { describe, expect, it } from 'vitest';
import { createStopLine } from './stopLine';

const STOPS = ['door', 'kitchen', 'bedroom', 'attic', 'roof'] as const;
type Stop = (typeof STOPS)[number];
const line = createStopLine<Stop>(STOPS);

describe('the stops along a line', () => {
  it.each(STOPS)('stand exactly at %s once the page is scrolled to it', (stop) => {
    expect(line.placeAt(line.scrollTo(stop))).toBe(STOPS.indexOf(stop));
  });

  it('linger: the same scroll goes a shorter way at a stop than between two', () => {
    const step = 0.05;
    const atTheStop = line.scrollTo('bedroom');
    const halfway = (atTheStop + line.scrollTo('attic')) / 2;

    const wayAtTheStop = line.placeAt(atTheStop + step) - line.placeAt(atTheStop);
    const wayHalfway = line.placeAt(halfway + step) - line.placeAt(halfway);

    expect(wayAtTheStop).toBeLessThan(wayHalfway / 3);
  });

  it('never stop the scroll: each bit of it goes further, from the first to the last', () => {
    const steps = 4000;
    const places = Array.from({ length: steps + 1 }, (_, step) => line.placeAt((step / steps) * line.length));

    for (const [step, place] of places.slice(1).entries()) expect(place).toBeGreaterThan(places[step]!);
  });

  it('go no further than the first and the last', () => {
    expect(line.placeAt(-0.4)).toBe(0);
    expect(line.placeAt(line.length + 0.4)).toBe(STOPS.length - 1);
  });
});

describe('the closest stop', () => {
  it('is the one the visit is nearer to', () => {
    expect(line.closestTo(2.4)).toBe('bedroom');
    expect(line.closestTo(2.6)).toBe('attic');
  });
});

describe('the stop after', () => {
  it.each([
    { from: 'a stop', place: 1, next: 'bedroom' },
    { from: 'between two stops', place: 2.3, next: 'attic' },
    { from: 'a stop that the page reached within a pixel', place: 2.9999, next: 'roof' },
    { from: 'the last one', place: 4, next: 'roof' },
  ])('is the next one from $from', ({ place, next }) => {
    expect(line.after(place)).toBe(next);
  });
});

describe('the stop before', () => {
  it.each([
    { from: 'a stop', place: 3, previous: 'bedroom' },
    { from: 'between two stops', place: 2.7, previous: 'bedroom' },
    { from: 'a stop that the page reached within a pixel', place: 3.0001, previous: 'bedroom' },
    { from: 'the first one', place: 0, previous: 'door' },
  ])('is the previous one from $from', ({ place, previous }) => {
    expect(line.before(place)).toBe(previous);
  });
});
