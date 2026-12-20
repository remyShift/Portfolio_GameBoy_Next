import { describe, expect, it, vi } from 'vitest';
import { placeAt, scrollTo, STOPS } from './stops';
import { createTour } from './tour';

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
});
