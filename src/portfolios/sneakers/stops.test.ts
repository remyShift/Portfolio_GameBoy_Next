import { describe, expect, it } from 'vitest';
import { closestStopTo, PAGE_LENGTH, placeAt, scrollTo, stopAfter, stopBefore, STOPS } from './stops';

describe('the stops of the visit', () => {
  it('go from the top of the pile down each box, then to the gauge and to the empty box', () => {
    expect(STOPS).toEqual(['top', 'kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma', 'gauge', 'empty-box']);
  });

  it.each(STOPS)('stand exactly at %s once the page is scrolled to it', (stop) => {
    expect(placeAt(scrollTo(stop))).toBe(STOPS.indexOf(stop));
  });

  it('lingers at each stop: the same scroll goes a shorter way there than between two stops', () => {
    const step = 0.05;
    const atTheBox = scrollTo('kicksfolio');
    const halfway = (atTheBox + scrollTo('drumn-learn')) / 2;

    const wayAtTheBox = placeAt(atTheBox + step) - placeAt(atTheBox);
    const wayHalfway = placeAt(halfway + step) - placeAt(halfway);

    expect(wayAtTheBox).toBeLessThan(wayHalfway / 3);
  });

  it('never stops the scroll: each bit of it goes further down, from the top to the foot of the pile', () => {
    const steps = 7000;
    const places = Array.from({ length: steps + 1 }, (_, step) => placeAt((step / steps) * PAGE_LENGTH));

    for (const [step, place] of places.slice(1).entries()) expect(place).toBeGreaterThan(places[step]!);
  });

  it('goes no further than the top and the foot of the pile', () => {
    expect(placeAt(-0.4)).toBe(0);
    expect(placeAt(PAGE_LENGTH)).toBe(STOPS.length - 1);
    expect(placeAt(PAGE_LENGTH + 0.4)).toBe(STOPS.length - 1);
  });
});

describe('the closest stop', () => {
  it('is the one the visit is nearer to', () => {
    expect(closestStopTo(2.4)).toBe('e-commerce');
    expect(closestStopTo(2.6)).toBe('kicksfolio');
  });
});

describe('the stop after', () => {
  it('is the next one down the pile', () => {
    expect(stopAfter(STOPS.indexOf('kasten'))).toBe('e-commerce');
  });

  it('is the one ahead, between two stops', () => {
    expect(stopAfter(2.3)).toBe('kicksfolio');
  });

  it('is the next one from a stop that the page reached within a pixel', () => {
    expect(stopAfter(2.9999)).toBe('drumn-learn');
  });

  it('is the last one at the foot of the pile', () => {
    expect(stopAfter(STOPS.length - 1)).toBe('empty-box');
  });
});

describe('the stop before', () => {
  it('is the next one up the pile', () => {
    expect(stopBefore(STOPS.indexOf('kicksfolio'))).toBe('e-commerce');
  });

  it('is the one behind, between two stops', () => {
    expect(stopBefore(2.7)).toBe('e-commerce');
  });

  it('is the one above a stop that the page reached within a pixel', () => {
    expect(stopBefore(3.0001)).toBe('e-commerce');
  });

  it('is the top at the top', () => {
    expect(stopBefore(0)).toBe('top');
  });
});
