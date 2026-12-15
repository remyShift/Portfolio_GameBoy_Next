import { describe, expect, it } from 'vitest';
import type { Direction } from '../buttons';
import { type Place, placeAfter, TRAIL } from './trail';

const walk = (from: Place, directions: Direction[]) => directions.reduce<Place>(placeAfter, from);

describe('where a direction leads on the mountain', () => {
  it('goes down through every step, from the summit to the first job', () => {
    const visited = TRAIL.slice(1).reduce<Place[]>(
      (places) => [...places, placeAfter(places.at(-1) ?? 'summit', 'down')],
      ['summit'],
    );

    expect(visited).toEqual(TRAIL);
  });

  it('climbs back the same way', () => {
    expect(walk('kasten', ['up', 'up'])).toBe('summit');
  });

  it('ends at the summit and at the foot of the mountain', () => {
    expect(placeAfter('summit', 'up')).toBe('summit');
    expect(placeAfter('maximo', 'down')).toBe('maximo');
  });

  it('finds the tent on the left of the camp and the radio on its right', () => {
    expect(placeAfter('camp', 'left')).toBe('tent');
    expect(placeAfter('camp', 'right')).toBe('radio');
    expect(walk('camp', ['left', 'left'])).toBe('tent');
    expect(walk('camp', ['left', 'right'])).toBe('camp');
    expect(walk('camp', ['right', 'left'])).toBe('camp');
  });

  it('leaves the tent and the radio by the trail too', () => {
    expect(placeAfter('tent', 'down')).toBe('kasten');
    expect(placeAfter('radio', 'up')).toBe('summit');
  });

  it('has nothing beside the other steps', () => {
    expect(walk('spash', ['left', 'right', 'right'])).toBe('spash');
  });
});
