import { describe, expect, it, vi } from 'vitest';
import { scrollTo, STOPS, WALK_LENGTH } from './stops';
import { createTour } from './tour';

describe('the visit of the shop', () => {
  it('starts in the street, goes along the fridges from the latest project, and ends at the till', () => {
    expect(STOPS).toEqual(['street', 'kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma', 'till']);
    expect(createTour().stop.get()).toBe('street');
  });

  it('goes to the next stop and to the one before', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));

    tour.goForward();
    tour.goBack();

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('e-commerce')], [scrollTo('street')]]);
  });

  it('tells each change to those who draw it', () => {
    const tour = createTour();
    const change = vi.fn();
    tour.onChange(change);

    tour.followScroll(1.2);

    expect(change).toHaveBeenCalledTimes(1);
  });
});

describe('the ticket', () => {
  it.each(STOPS)('is not out yet at %s', (stop) => {
    const { tour } = tourScrolledTo(scrollTo(stop));

    expect(tour.isTicketOut.get()).toBe(false);
  });

  it('comes over the till as the page goes on, and goes back', () => {
    const { tour } = tourScrolledTo(WALK_LENGTH + 0.3);

    expect(tour.isTicketOut.get()).toBe(true);
    expect(tour.stop.get()).toBe('till');

    tour.followScroll(WALK_LENGTH);
    expect(tour.isTicketOut.get()).toBe(false);
  });

  it('is already there when the page opens on it', () => {
    const tour = createTour();

    tour.startAt(WALK_LENGTH + 1);

    expect(tour.isTicketOut.get()).toBe(true);
  });

  it('can be asked for from the street, without the walk', () => {
    const { tour, scrollRequest } = tourScrolledTo(0);

    tour.goToTicket();

    expect(scrollRequest.mock.lastCall?.[0]).toBeGreaterThan(WALK_LENGTH);
  });

  it('is what comes after the till', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('till'));

    tour.goForward();

    expect(scrollRequest.mock.lastCall?.[0]).toBeGreaterThan(WALK_LENGTH);
  });
});

function tourScrolledTo(scrolled: number) {
  const tour = createTour();
  const scrollRequest = vi.fn();
  tour.onScrollRequest(scrollRequest);
  tour.followScroll(scrolled);
  return { tour, scrollRequest };
}
