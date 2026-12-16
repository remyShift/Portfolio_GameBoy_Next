import { describe, expect, it, vi } from 'vitest';
import { poseOf } from './character';
import { FLOORS } from './looks';
import { PAGE_LENGTH, scrollToDoorOf } from './pageScroll';
import { createTour, type Tour } from './tour';

const FRAME = 1 / 60;

function wait(tour: Tour, seconds: number) {
  for (let frame = 0; frame < seconds / FRAME; frame += 1) tour.advance(FRAME);
}

/** A tour whose page scrolls when it is asked to, as a browser does. */
function createVisitedTour() {
  const tour = createTour();
  tour.onScrollRequest(tour.followScroll);
  return tour;
}

describe('a tour of the building', () => {
  it('starts at the first door', () => {
    const tour = createTour();

    expect(tour.floor.get()).toBe('maximo');
    expect(tour.character().wears).toBe('maximo');
    expect(tour.isAtRest()).toBe(true);
  });

  it('takes the character where the page is scrolled', () => {
    const tour = createTour();
    tour.followScroll(scrollToDoorOf('ada'));
    wait(tour, 5);

    expect(tour.floor.get()).toBe('ada');
    expect(tour.character()).toMatchObject({ position: 2, wears: 'ada' });

    tour.followScroll(0);
    wait(tour, 5);
    expect(tour.character()).toMatchObject({ position: 0, wears: 'maximo' });
  });

  it('finds the character already there when the page opens on a floor, in another language for instance', () => {
    const tour = createTour();

    tour.startAt(scrollToDoorOf('olis-lab'));

    expect(tour.floor.get()).toBe('olis-lab');
    expect(tour.character()).toMatchObject({ position: 6, wears: 'olis-lab' });
    expect(tour.hasExplored.get()).toBe(true);
    expect(tour.isAtRest()).toBe(true);
  });

  it('goes straight to a floor, and scrolls the page there', () => {
    const tour = createVisitedTour();
    const scroll = vi.fn();
    tour.onScrollRequest(scroll);

    tour.goTo('kasten');
    expect(scroll).toHaveBeenCalledExactlyOnceWith(scrollToDoorOf('kasten'));
    expect(tour.floor.get()).toBe('kasten');

    wait(tour, 4);
    expect(tour.character()).toMatchObject({ position: 8, wears: 'kasten' });
  });

  it('goes from floor to floor, and no further than both ends', () => {
    const tour = createVisitedTour();
    tour.goDown();
    expect(tour.floor.get()).toBe('maximo');

    const visited = FLOORS.map(() => {
      const floor = tour.floor.get();
      tour.goUp();
      return floor;
    });
    expect(visited).toEqual(FLOORS);
    expect(tour.floor.get()).toBe('your-place');
  });

  it.each([0.3, 0.6])('goes from the stairs to the door above or below, %s of the way up', (climbed) => {
    const onTheStairs = scrollToDoorOf('school-42') + 0.175 + climbed * 0.65;
    const tour = createVisitedTour();

    tour.followScroll(onTheStairs);
    tour.goUp();
    expect(tour.floor.get()).toBe('ada');

    tour.followScroll(onTheStairs);
    tour.goDown();
    expect(tour.floor.get()).toBe('school-42');
  });

  it('tells the scene each time there is something to draw', () => {
    const tour = createTour();
    const draw = vi.fn();
    tour.onRequest(draw);

    tour.followScroll(PAGE_LENGTH / 2);
    tour.ring('ada');
    tour.preferLessMotion(true);

    expect(draw.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});

describe('what the visitor already knows how to do', () => {
  it('is nothing until they climb or ring', () => {
    const tour = createVisitedTour();
    tour.followScroll(0.05);
    tour.preferLessMotion(true);

    expect(tour.hasExplored.get()).toBe(false);
  });

  it('is not forgotten once they are back at the first door', () => {
    const climber = createVisitedTour();
    climber.goTo('ada');
    climber.goTo('maximo');
    expect(climber.hasExplored.get()).toBe(true);

    const ringer = createVisitedTour();
    ringer.ring('maximo');
    expect(ringer.hasExplored.get()).toBe(true);
  });
});

describe('ringing at a door', () => {
  it('opens it, once the bell has rung', () => {
    const tour = createVisitedTour();
    tour.ring('maximo');
    wait(tour, 0.2);
    expect(tour.isRinging()).toBe(true);
    expect(tour.answer.get()).toBeNull();

    wait(tour, 3);
    expect(tour.openingOf('maximo')).toBe(1);
    expect(tour.answer.get()).toEqual({ floor: 'maximo', isOpen: true });
    expect(tour.isAtRest()).toBe(true);
  });

  it('first takes the character to the door, when they are elsewhere', () => {
    const tour = createVisitedTour();
    tour.ring('school-42');
    wait(tour, 0.5);
    expect(poseOf(tour.character())).not.toBe('standing');
    expect(tour.isRinging()).toBe(false);

    tour.ring('ada');
    wait(tour, 8);
    expect(tour.character().position).toBe(2);
    expect(tour.openingOf('ada')).toBe(1);
    expect(tour.openingOf('school-42')).toBe(0);
  });

  it('never opens the one of School 42', () => {
    const tour = createVisitedTour();
    tour.ring('school-42');
    wait(tour, 12);

    expect(tour.openingOf('school-42')).toBe(0);
    expect(tour.answer.get()).toEqual({ floor: 'school-42', isOpen: false });
  });

  it('brings the visitor closer to read what was said there, until they leave', () => {
    const tour = createVisitedTour();
    expect(tour.closenessTo('school-42')).toBe(0);

    tour.ring('school-42');
    wait(tour, 12);
    expect(tour.closenessTo('school-42')).toBe(1);

    tour.goUp();
    wait(tour, 5);
    expect(tour.closenessTo('school-42')).toBe(0);
    expect(tour.isAtRest()).toBe(true);
  });

  it('opens the last one too, like any other', () => {
    const tour = createVisitedTour();
    tour.ring('your-place');
    wait(tour, 8);

    expect(tour.openingOf('your-place')).toBe(1);
    expect(tour.answer.get()).toEqual({ floor: 'your-place', isOpen: true });
  });

  it('is refused twice at School 42, until the character leaves or rings again', () => {
    const tour = createVisitedTour();
    tour.ring('school-42');
    expect(tour.refusals.get()).toBe(0);
    wait(tour, 12);
    expect(tour.refusals.get()).toBe(2);

    tour.ring('school-42');
    expect(tour.refusals.get()).toBe(0);
    wait(tour, 12);
    tour.goUp();
    expect(tour.refusals.get()).toBe(0);
  });

  it('changes nothing when the visitor insists before the answer', () => {
    const tour = createVisitedTour();
    tour.ring('maximo');
    wait(tour, 0.6);
    tour.ring('maximo');
    wait(tour, 0.2);

    expect(tour.isRinging()).toBe(false);
  });

  it('can be done again at a door that was slammed', () => {
    const tour = createVisitedTour();
    tour.ring('school-42');
    wait(tour, 12);
    tour.ring('school-42');
    wait(tour, 0.2);

    expect(tour.isRinging()).toBe(true);
    expect(tour.answer.get()).toBeNull();
  });
});

describe('reading at a door', () => {
  it('starts at School 42 after the second no, and not between the two', () => {
    const tour = createVisitedTour();
    tour.ring('school-42');
    const refusalsWhenRead: number[] = [];
    tour.reading.subscribe(() => refusalsWhenRead.push(tour.refusals.get()));
    wait(tour, 12);

    expect(refusalsWhenRead).toEqual([2]);
    expect(tour.reading.get()).toEqual({ floor: 'school-42', isSheetOpen: false });
  });

  it('ends when the visitor scrolls away, even with the sheet open', () => {
    const tour = createVisitedTour();
    tour.ring('ada');
    wait(tour, 8);
    tour.openSheet();
    expect(tour.reading.get()).toEqual({ floor: 'ada', isSheetOpen: true });

    tour.followScroll(scrollToDoorOf('kasten'));
    expect(tour.reading.get()).toBeNull();
  });

  it('leaves the door open once the sheet is closed', () => {
    const tour = createVisitedTour();
    tour.ring('ada');
    wait(tour, 8);
    tour.openSheet();
    tour.closeSheet();

    expect(tour.openingOf('ada')).toBe(1);
    expect(tour.reading.get()).toEqual({ floor: 'ada', isSheetOpen: false });
  });
});

describe('an open door', () => {
  function openMaximo() {
    const tour = createVisitedTour();
    tour.ring('maximo');
    wait(tour, 3);
    return tour;
  }

  it('closes when the visitor scrolls away', () => {
    const tour = openMaximo();
    tour.followScroll(scrollToDoorOf('maximo') + 0.5);
    expect(tour.answer.get()).toBeNull();

    wait(tour, 4);
    expect(tour.openingOf('maximo')).toBe(0);
  });

  it('stays open when the page moves too little to leave', () => {
    const tour = openMaximo();
    tour.followScroll(scrollToDoorOf('maximo') + 0.1);
    wait(tour, 1);

    expect(tour.openingOf('maximo')).toBe(1);
  });

  it('closes when the visitor asks for it', () => {
    const tour = openMaximo();
    tour.ring('maximo');
    wait(tour, 2);

    expect(tour.openingOf('maximo')).toBe(0);
    expect(tour.answer.get()).toBeNull();
    expect(tour.isAtRest()).toBe(true);
  });
});

describe('a visitor who prefers less motion', () => {
  it('finds the door open at once, and the one of School 42 closed', () => {
    const tour = createVisitedTour();
    tour.preferLessMotion(true);
    tour.ring('ada');
    tour.advance(FRAME);
    tour.advance(FRAME);
    expect(tour.openingOf('ada')).toBe(1);

    tour.ring('school-42');
    tour.advance(FRAME);
    tour.advance(FRAME);
    expect(tour.openingOf('ada')).toBe(0);
    expect(tour.answer.get()).toEqual({ floor: 'school-42', isOpen: false });
  });

  it('is told both refusals of School 42 at once, without any shock', () => {
    const tour = createVisitedTour();
    tour.preferLessMotion(true);
    tour.ring('school-42');
    const jolts = [1, 2, 3].map(() => {
      tour.advance(FRAME);
      return tour.jolt();
    });

    expect(tour.refusals.get()).toBe(2);
    expect(jolts).toEqual([0, 0, 0]);
  });
});

describe('the menu of the building', () => {
  it('opens and folds with the same button', () => {
    const tour = createTour();
    expect(tour.isMenuOpen.get()).toBe(false);

    tour.toggleMenu();
    expect(tour.isMenuOpen.get()).toBe(true);

    tour.toggleMenu();
    expect(tour.isMenuOpen.get()).toBe(false);
  });

  it.each(['kasten', 'maximo'] as const)('folds when it leads to %s, from the first floor', (floor) => {
    const tour = createVisitedTour();
    tour.toggleMenu();

    tour.goTo(floor);

    expect(tour.isMenuOpen.get()).toBe(false);
    expect(tour.floor.get()).toBe(floor);
  });
});
