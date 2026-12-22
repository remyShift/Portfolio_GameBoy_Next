import { describe, expect, it, vi } from 'vitest';
import { DOORSTEP, scrollTo, WALK_LENGTH } from './stops';
import { createWalk, type Walk } from './walk';

const IMAGE = 1 / 60;

describe('the doors of the shop', () => {
  it('stop the visitor who scrolls, in the street', () => {
    const { walk } = walkInTheStreet();

    walk.followScroll(WALK_LENGTH + 1);

    expect(walk.isOpen.get()).toBe(false);
    expect(walk.place()).toBeLessThan(0.5);
    expect(walk.stop.get()).toBe('street');
    expect(walk.isInside.get()).toBe(false);
    expect(walk.isTicketOut.get()).toBe(false);
  });

  it('let the visitor come in front of them', () => {
    const { walk } = walkInTheStreet();

    walk.followScroll(DOORSTEP);

    expect(walk.place()).toBeGreaterThan(0.3);
  });

  it('slide once the visitor presses them, and stay open', () => {
    const { walk } = walkInTheStreet();
    letGoBy(walk, 5);
    expect(walk.doorsOpening()).toBe(0);

    walk.enter();
    letGoBy(walk, 0.3);
    expect(walk.isOpen.get()).toBe(true);
    expect(walk.doorsOpening()).toBeGreaterThan(0);
    expect(walk.doorsOpening()).toBeLessThan(1);

    letGoBy(walk, 5);
    walk.followScroll(0);
    letGoBy(walk, 5);
    expect(walk.doorsOpening()).toBe(1);
  });

  it('let the visitor scroll wherever they want once open', () => {
    const { walk } = walkInTheStreet();
    walk.enter();
    letGoBy(walk, 5);

    walk.followScroll(scrollTo('enigma'));

    expect(walk.stop.get()).toBe('enigma');
  });
});

describe('going in', () => {
  it('asks the page to come to the first fridge, once the page is long enough', () => {
    const { walk, scrollRequest } = walkInTheStreet();

    walk.enter();
    expect(scrollRequest).not.toHaveBeenCalled();

    walk.goOn();
    walk.goOn();
    expect(scrollRequest.mock.calls).toEqual([[scrollTo('kasten')]]);
  });

  it('takes the time to walk, from where the visitor stands', () => {
    const { walk } = walkInTheStreet();
    walk.followScroll(DOORSTEP);
    const doorstep = walk.place();
    goIn(walk);
    expect(walk.place()).toBe(doorstep);

    letGoBy(walk, 1);
    expect(walk.place()).toBeGreaterThan(doorstep);
    expect(walk.place()).toBeLessThan(1);
    expect(walk.isInside.get()).toBe(false);

    letGoBy(walk, 3);
    expect(walk.place()).toBe(1);
    expect(walk.isInside.get()).toBe(true);
  });

  it('goes on to where the page has been scrolled meanwhile, and tells the scene', () => {
    const { walk, change } = walkInTheStreet();
    goIn(walk);
    walk.followScroll(scrollTo('e-commerce'));
    change.mockClear();

    letGoBy(walk, 5);

    expect(walk.place()).toBe(2);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('is done at once for who prefers less motion', () => {
    const { walk } = walkInTheStreet();
    walk.preferLessMotion(true);

    goIn(walk);
    walk.advance(IMAGE);

    expect(walk.place()).toBe(1);
    expect(walk.doorsOpening()).toBe(1);
    expect(walk.isInside.get()).toBe(true);
  });

  it('is undone by going back to the street', () => {
    const { walk } = walkInTheStreet();
    goIn(walk);
    letGoBy(walk, 5);

    walk.followScroll(scrollTo('street'));

    expect(walk.isInside.get()).toBe(false);
  });
});

describe('the ticket, asked for from the street', () => {
  it('opens the shop too, without the walk', () => {
    const { walk, scrollRequest } = walkInTheStreet();

    walk.goToTicket();
    walk.goOn();

    expect(walk.isOpen.get()).toBe(true);
    const asked = scrollRequest.mock.lastCall?.[0] as number;
    expect(asked).toBeGreaterThan(WALK_LENGTH);
    walk.followScroll(asked);
    expect(walk.isTicketOut.get()).toBe(true);
    expect(walk.stop.get()).toBe('till');
  });
});

function walkInTheStreet() {
  const change = vi.fn();
  const walk = createWalk(change);
  const scrollRequest = vi.fn();
  walk.onScrollRequest(scrollRequest);
  return { walk, change, scrollRequest };
}

/** The visitor presses the doors, and the page follows. */
function goIn(walk: Walk) {
  walk.enter();
  walk.followScroll(scrollTo('kasten'));
}

function letGoBy(walk: Walk, seconds: number) {
  for (let image = 0; image < seconds / IMAGE; image++) walk.advance(IMAGE);
}
