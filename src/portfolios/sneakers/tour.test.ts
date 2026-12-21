import { describe, expect, it, vi } from 'vitest';
import { isPileAtRest } from './fall';
import { PILE, restingHeightOf } from './pile';
import { placeAt, scrollTo, STOPS } from './stops';
import { createTour, type Tour } from './tour';

describe('the tour of the pile', () => {
  it('starts at the top', () => {
    expect(createTour().stop.get()).toBe('top');
  });

  it('opens where the page was scrolled', () => {
    const tour = createTour();

    tour.startAt(scrollTo('enigma'));

    expect(tour.stop.get()).toBe('enigma');
  });

  it('follows the scroll of the page, at the closest stop', () => {
    const tour = createTour();
    const scrolled = scrollTo('kicksfolio') + 0.3;

    tour.followScroll(scrolled);

    expect(tour.place()).toBe(placeAt(scrolled));
    expect(tour.stop.get()).toBe('kicksfolio');
  });
});

describe('the invitation to scroll', () => {
  it('is there at first', () => {
    expect(createTour().hasScrolled.get()).toBe(false);
  });

  it('goes once the page is scrolled, even a little, and does not come back at the top', () => {
    const tour = createTour();

    tour.followScroll(0.05);
    tour.followScroll(0);

    expect(tour.hasScrolled.get()).toBe(true);
  });

  it('is not there when the page opens already scrolled down', () => {
    const tour = createTour();

    tour.startAt(scrollTo('enigma'));

    expect(tour.hasScrolled.get()).toBe(true);
  });
});

describe('a stop asked for without scrolling', () => {
  it('asks the page to scroll there', () => {
    const tour = createTour();
    const scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);

    tour.goTo('enigma');

    expect(scrollRequest).toHaveBeenCalledWith(scrollTo('enigma'));
  });

  it('is the next one down the pile with the arrow down, and the one above with the arrow up', () => {
    const tour = createTour();
    const scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);
    tour.followScroll(scrollTo('kasten'));

    tour.goDown();
    tour.goUp();

    expect(scrollRequest.mock.calls).toEqual([[scrollTo('e-commerce')], [scrollTo('top')]]);
  });

  it('asks for nothing when the visit is already there', () => {
    const tour = createTour();
    const scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);

    tour.goUp();

    expect(scrollRequest).not.toHaveBeenCalled();
  });
});

describe('the tour for a visitor who prefers less motion', () => {
  it('jumps from stop to stop', () => {
    const tour = createTour();
    tour.preferLessMotion(true);

    tour.followScroll(scrollTo('kicksfolio') + 0.4);

    expect(tour.place()).toBe(STOPS.indexOf('kicksfolio'));
    expect(tour.prefersLessMotion()).toBe(true);
  });

  it('moves with the scroll again once they no longer ask for it', () => {
    const tour = createTour();
    tour.preferLessMotion(true);
    const scrolled = scrollTo('kicksfolio') + 0.4;
    tour.followScroll(scrolled);

    tour.preferLessMotion(false);

    expect(tour.place()).toBe(placeAt(scrolled));
  });
});

describe('the changes of the tour', () => {
  it('are told to those who draw it', () => {
    const tour = createTour();
    const change = vi.fn();
    tour.onChange(change);

    tour.followScroll(1.2);
    tour.preferLessMotion(true);

    expect(change).toHaveBeenCalledTimes(2);
  });

  it('include the cursor of the gauge going to another step', () => {
    const tour = createTour();
    const change = vi.fn();
    tour.onChange(change);

    tour.gauge.goForward();
    tour.gauge.goBack();
    tour.gauge.goBack();

    expect(change).toHaveBeenCalledTimes(2);
  });
});

describe('a hand across the screen', () => {
  it('measures the career at the gauge', () => {
    const tour = tourOnAPileAtRest();

    tour.followScroll(scrollTo('gauge'));

    expect(tour.isMeasuring()).toBe(true);
  });

  it('turns the pile everywhere else', () => {
    const tour = tourOnAPileAtRest();

    const measuring = STOPS.filter((stop) => {
      tour.followScroll(scrollTo(stop));
      return tour.isMeasuring();
    });

    expect(measuring).toEqual(['gauge']);
  });

  it('turns the object of the box that is out, even with the gauge in view behind it', () => {
    const tour = tourOnAPileAtRest();
    tour.followScroll(scrollTo('gauge'));

    tour.openBox('enigma');

    expect(tour.isMeasuring()).toBe(false);
  });
});

/** A tour whose pile has arrived and rests, as when the visitor has been there for a while. */
function tourOnAPileAtRest() {
  const tour = createTour();
  tour.arrive();
  advance(tour, 5);
  return tour;
}

/** Lets some seconds go by, one image at a time. */
function advance(tour: Tour, seconds: number) {
  for (let time = 0; time < seconds - 1e-9; time += IMAGE) tour.advance(IMAGE);
}

const IMAGE = 1 / 60;

describe('opening a box', () => {
  it('is refused while the pile arrives', () => {
    const tour = createTour();
    tour.arrive();

    tour.openBox('kasten');

    expect(tour.opening()).toEqual({ phase: 'shut' });
  });

  it('is refused while another box opens', () => {
    const tour = tourOnAPileAtRest();
    tour.openBox('kasten');

    tour.openBox('enigma');

    expect(tour.opening()).toMatchObject({ box: 'kasten' });
  });

  it('is refused while another box is put back', () => {
    const tour = tourOnAPileAtRest();
    tour.openBox('kasten');
    advance(tour, 3);
    tour.closeBox();

    tour.openBox('enigma');

    expect(tour.opening()).toMatchObject({ box: 'kasten', phase: 'closing' });
  });

  it('takes the visit to that box', () => {
    const tour = tourOnAPileAtRest();
    const scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);

    tour.openBox('e-commerce');

    expect(scrollRequest).toHaveBeenCalledWith(scrollTo('e-commerce'));
  });
});

describe('a box taken out of the pile', () => {
  const OLIS_LAB = PILE.indexOf('e-commerce');

  it('stays in the pile while it slides out, and leaves it once it is out from under the others', () => {
    const tour = tourOnAPileAtRest();
    tour.openBox('e-commerce');

    advance(tour, 0.5);
    const sliding = tour.pile();
    advance(tour, 0.1);

    expect(sliding[OLIS_LAB]!.isOut).toBe(false);
    expect(tour.pile()[OLIS_LAB]!.isOut).toBe(true);
  });

  it('lets the boxes above fall into its place', () => {
    const tour = tourOnAPileAtRest();
    tour.openBox('e-commerce');

    advance(tour, 3);

    expect(tour.pile()[0]!.height).toBeCloseTo(restingHeightOf('e-commerce'));
  });

  it('lifts the boxes above while it is put back, then goes in and lets them fall onto it', () => {
    const tour = tourOnAPileAtRest();
    tour.openBox('e-commerce');
    advance(tour, 3);
    tour.closeBox();

    advance(tour, 1);
    const lifted = tour.pile()[0]!.height;
    advance(tour, 4);

    expect(lifted).toBeGreaterThan(restingHeightOf('kasten'));
    expect(tour.opening()).toEqual({ phase: 'shut' });
    expect(tour.pile().map(({ height }) => height)).toEqual(
      PILE.map(restingHeightOf).map((height) => expect.closeTo(height)),
    );
    expect(tour.pile()[OLIS_LAB]!.isOut).toBe(false);
    expect(isPileAtRest(tour.pile())).toBe(true);
  });

  it('is open within half a second and back within another, the pile still, for who prefers less motion', () => {
    const tour = createTour();
    tour.preferLessMotion(true);
    tour.arrive();
    tour.openBox('e-commerce');

    advance(tour, 0.5);
    const open = { opening: tour.opening(), pile: tour.pile() };
    tour.closeBox();
    advance(tour, 0.5);

    expect(open.opening).toMatchObject({ phase: 'open' });
    expect(open.pile[0]!.height).toBe(restingHeightOf('e-commerce'));
    expect(tour.opening()).toEqual({ phase: 'shut' });
    expect(tour.pile().map(({ height }) => height)).toEqual(PILE.map(restingHeightOf));
    expect(isPileAtRest(tour.pile())).toBe(true);
  });

  it('keeps the visit where it is: the arrows and the little pile lead nowhere', () => {
    const tour = tourOnAPileAtRest();
    tour.followScroll(scrollTo('kasten'));
    tour.openBox('kasten');
    const scrollRequest = vi.fn();
    tour.onScrollRequest(scrollRequest);

    tour.goDown();
    tour.goTo('enigma');

    expect(scrollRequest).not.toHaveBeenCalled();
  });
});

describe('what is told of the box that is out', () => {
  it('is its story, once it can be read, until the box is put back', () => {
    const tour = tourOnAPileAtRest();
    const told = vi.fn();
    tour.boxOut.subscribe(() => told(tour.boxOut.get()));

    tour.openBox('enigma');
    advance(tour, 3);
    tour.closeBox();
    advance(tour, 2);

    expect(told.mock.calls).toEqual([
      [{ box: 'enigma', isReadable: false, isPutBack: false }],
      [{ box: 'enigma', isReadable: true, isPutBack: false }],
      [{ box: 'enigma', isReadable: false, isPutBack: true }],
      [null],
    ]);
  });

  it('is a change of what the scene shows, from the moment it is asked for', () => {
    const tour = tourOnAPileAtRest();
    const change = vi.fn();
    tour.onChange(change);

    tour.openBox('enigma');
    tour.closeBox();

    expect(change).toHaveBeenCalledTimes(2);
  });
});

describe('the landing of the pile', () => {
  it('is told once the boxes can be opened, and not before', () => {
    const tour = createTour();
    tour.arrive();
    const before = tour.hasLanded.get();

    advance(tour, 2.5);

    expect(before).toBe(false);
    expect(tour.hasLanded.get()).toBe(true);
  });

  it('is at once for who prefers less motion', () => {
    const tour = createTour();
    tour.preferLessMotion(true);

    tour.arrive();

    expect(tour.hasLanded.get()).toBe(true);
  });
});
