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

describe('going in', () => {
  it('is done once the visitor is past the sliding doors, in front of the first fridge', () => {
    const { tour } = tourScrolledTo(scrollTo('street'));
    expect(tour.isInside.get()).toBe(false);

    tour.followScroll(scrollTo('kasten') * 0.7);
    expect(tour.stop.get()).toBe('kasten');
    expect(tour.isInside.get()).toBe(false);

    tour.followScroll(scrollTo('kasten'));
    expect(tour.isInside.get()).toBe(true);
  });

  it('lasts until the ticket, and is undone by going back to the street', () => {
    const { tour } = tourScrolledTo(scrollTo('till'));
    expect(tour.isInside.get()).toBe(true);

    tour.followScroll(scrollTo('street'));
    expect(tour.isInside.get()).toBe(false);
  });

  it('is done at once for who prefers less motion: the camera goes from the street to the fridge', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten') * 0.7);

    tour.preferLessMotion(true);

    expect(tour.isInside.get()).toBe(true);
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

describe('the fridges', () => {
  const SECOND = 1;

  it('stay shut until the scene draws them: nothing would move, and the page would be stuck', () => {
    const { tour, scrollRequest } = tourNotDrawnYet(scrollTo('kasten'));

    tour.openDoor('enigma');
    expect(tour.isDrawn.get()).toBe(false);
    expect(tour.opening()).toEqual({ phase: 'shut' });
    expect(scrollRequest).not.toHaveBeenCalled();

    tour.advance(0);
    tour.openDoor('enigma');
    expect(tour.isDrawn.get()).toBe(true);
    expect(tour.opening()).toMatchObject({ phase: 'opening', project: 'enigma' });
  });

  it('open one at a time, and the page comes in front of the one that opens', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));

    tour.openDoor('enigma');
    tour.openDoor('kasten');

    expect(tour.opening()).toMatchObject({ phase: 'opening', project: 'enigma' });
    expect(scrollRequest.mock.calls).toEqual([[scrollTo('enigma')]]);
  });

  it('keep the visitor there until their door is shut', () => {
    const { tour, scrollRequest } = tourScrolledTo(scrollTo('kasten'));
    tour.openDoor('kasten');

    tour.goForward();
    tour.goBack();
    tour.goToTicket();

    expect(scrollRequest).not.toHaveBeenCalled();
  });

  it('tell what is out only when it changes, not at each image', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    const told = vi.fn();
    tour.productOut.subscribe(() => told(tour.productOut.get()));

    tour.openDoor('kasten');
    for (let image = 0; image < 120; image++) tour.advance(SECOND / 60);
    tour.closeDoor();
    for (let image = 0; image < 120; image++) tour.advance(SECOND / 60);

    expect(told.mock.calls).toEqual([
      [{ project: 'kasten', isReadable: false, isPutBack: false }],
      [{ project: 'kasten', isReadable: true, isPutBack: false }],
      [{ project: 'kasten', isReadable: false, isPutBack: true }],
      [null],
    ]);
  });
});

describe('the fog on the glass', () => {
  it('goes from the fridge in view, and only from that one', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));

    tour.wipe('kasten', 2);
    expect(tour.isGlassClear.get()).toBe(true);

    tour.followScroll(scrollTo('e-commerce'));
    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('comes back on the glasses that nobody touches', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);

    expect(tour.letFogReturn(4)).toEqual([]);
    expect(tour.letFogReturn(4)).toEqual(['kasten']);
    tour.letFogReturn(20);

    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('is whole again at once when the words written in it change', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);

    tour.fogAgain('kasten');

    expect(tour.isGlassClear.get()).toBe(false);
  });

  it('does not come back while the door is open', () => {
    const { tour } = tourScrolledTo(scrollTo('kasten'));
    tour.wipe('kasten', 2);
    tour.openDoor('kasten');

    expect(tour.letFogReturn(30)).toEqual([]);
    expect(tour.isGlassClear.get()).toBe(true);
  });
});

function tourScrolledTo(scrolled: number) {
  const visit = tourNotDrawnYet(scrolled);
  visit.tour.advance(0);
  return visit;
}

function tourNotDrawnYet(scrolled: number) {
  const tour = createTour();
  const scrollRequest = vi.fn();
  tour.onScrollRequest(scrollRequest);
  tour.followScroll(scrolled);
  return { tour, scrollRequest };
}
