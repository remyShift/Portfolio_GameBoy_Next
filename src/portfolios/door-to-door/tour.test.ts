import { describe, expect, it, vi } from 'vitest';
import { poseOf } from './character';
import { FLOORS } from './looks';
import { createTour, type Tour } from './tour';

const FRAME = 1 / 60;

function wait(tour: Tour, seconds: number) {
  for (let frame = 0; frame < seconds / FRAME; frame += 1) tour.advance(FRAME);
}

describe('a tour of the building', () => {
  it('starts at the first door', () => {
    const tour = createTour();

    expect(tour.floor.get()).toBe('maximo');
    expect(tour.character().wears).toBe('maximo');
  });

  it('goes up one floor at a time, and no higher than the last one', () => {
    const tour = createTour();
    const visited = FLOORS.map(() => {
      const floor = tour.floor.get();
      tour.goUp();
      return floor;
    });

    expect(visited).toEqual(FLOORS);
    expect(tour.floor.get()).toBe('your-place');
  });

  it('goes back down, and no lower than the first door', () => {
    const tour = createTour();
    tour.goUp();
    tour.goDown();
    tour.goDown();

    expect(tour.floor.get()).toBe('maximo');
  });

  it('dresses the character for the floor it reached', () => {
    const tour = createTour();
    tour.goUp();
    wait(tour, 2);

    expect(tour.character().wears).toBe('school-42');
  });

  it('walks for as long as the visitor asks', () => {
    const tour = createTour();
    tour.steer(1);
    wait(tour, 0.2);
    expect(tour.character().place).toBeGreaterThan(0);

    tour.steer(0);
    wait(tour, 0.1);
    expect(poseOf(tour.character())).toBe('standing');
  });

  it('tells the scene each time there is something to draw', () => {
    const tour = createTour();
    const draw = vi.fn();
    tour.onRequest(draw);

    tour.ring();
    tour.steer(-1);
    tour.goUp();

    expect(draw).toHaveBeenCalledTimes(3);
  });

  it('has nothing to draw once everything is done', () => {
    const tour = createTour();
    expect(tour.isAtRest()).toBe(true);

    tour.ring();
    expect(tour.isAtRest()).toBe(false);

    wait(tour, 2);
    expect(tour.isAtRest()).toBe(true);
  });
});
