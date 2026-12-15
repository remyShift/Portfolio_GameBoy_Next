import { describe, expect, it } from 'vitest';
import {
  JOURNEY_LENGTH,
  blendAt,
  canPlayAt,
  canReachCartridgesAt,
  canSeeScreenAt,
  closestStopTo,
  poseAt,
  scrollToPlayFrom,
  shouldInviteToScrollAt,
} from './journey';

const SCROLLS = Array.from({ length: 101 }, (_, step) => (step / 100) * JOURNEY_LENGTH);

describe('the journey of the console along the scroll', () => {
  it('arrives closed', () => {
    expect(poseAt(0)).toEqual({ from: 'closed', to: 'closed', travel: 0 });
  });

  it('stops on each framing, up to the screen', () => {
    const framings = SCROLLS.map(poseAt)
      .filter(({ from, to }) => from === to)
      .map(({ from }) => from);

    expect([...new Set(framings)]).toEqual(['closed', 'threeQuarter', 'play', 'screen']);
    expect(poseAt(JOURNEY_LENGTH)).toEqual({ from: 'screen', to: 'screen', travel: 0 });
  });

  it('moves from one framing to the next without a jump', () => {
    const opening = SCROLLS.map(poseAt).filter(({ from, to }) => from === 'closed' && to === 'threeQuarter');
    const travels = opening.map(({ travel }) => travel);

    expect(travels).toEqual(travels.toSorted((one, other) => one - other));
    expect(travels.at(0)).toBeLessThan(0.1);
    expect(travels.at(-1)).toBeGreaterThan(0.9);
  });

  it('stays at its ends when a phone bounces past them', () => {
    expect(poseAt(-0.3)).toEqual(poseAt(0));
    expect(poseAt(JOURNEY_LENGTH + 0.3)).toEqual(poseAt(JOURNEY_LENGTH));
  });
});

describe('where one plays', () => {
  it('is the stop that shows the buttons, and nowhere else, not even on the way there', () => {
    const played = SCROLLS.filter(canPlayAt).map(poseAt);

    expect(played.length).toBeGreaterThan(0);
    expect(played.every(({ from, to }) => from === 'play' && to === 'play')).toBe(true);
    expect(SCROLLS.map(poseAt).filter(({ from, to }) => from === 'play' && to === 'play')).toHaveLength(played.length);
  });
});

describe('the journey for a visitor who asked for less motion', () => {
  it('only ever shows a stop, the closest one', () => {
    const poses = SCROLLS.map((scrolled) => poseAt(closestStopTo(scrolled)));

    expect(poses.every(({ from, to }) => from === to)).toBe(true);
    expect(new Set(poses.map(({ from }) => from)).size).toBe(4);
  });

  it('leaves alone a scroll that is already at a stop', () => {
    expect(closestStopTo(0.1)).toBe(0.1);
  });
});

describe('what each framing sets, along the journey', () => {
  const LID_OPENING = { closed: 0, threeQuarter: 1, play: 1, screen: 1 };

  it('is the value of the framing at a stop', () => {
    expect(blendAt({ from: 'closed', to: 'closed', travel: 0 }, LID_OPENING)).toBe(0);
    expect(blendAt({ from: 'play', to: 'play', travel: 0 }, LID_OPENING)).toBe(1);
  });

  it('goes from one value to the other, leaving and arriving slowly', () => {
    const openingAt = (travel: number) => blendAt({ from: 'closed', to: 'threeQuarter', travel }, LID_OPENING);

    expect(openingAt(0.5)).toBe(0.5);
    expect(openingAt(0.1)).toBeLessThan(0.1);
    expect(openingAt(0.9)).toBeGreaterThan(0.9);
  });
});

describe('when the screen of the console can be seen', () => {
  it('is as soon as the lid starts to open, and until the end', () => {
    const opening = SCROLLS.findIndex((scrolled) => poseAt(scrolled).to !== 'closed');

    expect(SCROLLS.slice(0, opening).some(canSeeScreenAt)).toBe(false);
    expect(SCROLLS.slice(opening).every(canSeeScreenAt)).toBe(true);
  });
});

describe('the invitation to scroll', () => {
  it('stays until the visitor leaves the first view of the open console', () => {
    const lastInvited = SCROLLS.findLast(shouldInviteToScrollAt) ?? 0;

    expect(shouldInviteToScrollAt(0)).toBe(true);
    expect(poseAt(lastInvited).to).toBe('threeQuarter');
    expect(SCROLLS.filter((scrolled) => scrolled > lastInvited).some(shouldInviteToScrollAt)).toBe(false);
  });
});

describe('the cartridges along the journey', () => {
  it('can be pressed from the first view of the open console to the one where one plays', () => {
    expect([0, 0.7, 1.4, 2, 3, 4, 5].map(canReachCartridgesAt)).toEqual([false, false, true, true, true, false, false]);
  });

  it('take the visitor where one plays', () => {
    expect(canPlayAt(scrollToPlayFrom(1.4))).toBe(true);
    expect(canPlayAt(scrollToPlayFrom(2))).toBe(true);
  });

  it('leave them where they are when they can already play', () => {
    expect(scrollToPlayFrom(3.2)).toBe(3.2);
  });
});
