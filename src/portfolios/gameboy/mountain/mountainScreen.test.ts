import { describe, expect, it } from 'vitest';
import type { Button } from '../buttons';
import {
  type MountainScreen,
  MOUNTAIN_AT_START,
  type Outcome,
  outcomeOf,
  SHOWN_PROJECTS,
  withAddressCopied,
} from './mountainScreen';

const CONSOLE = { pageCount: () => 2, isMusicOn: () => true };

function press(buttons: Button[], from: MountainScreen = MOUNTAIN_AT_START, console = CONSOLE): Outcome {
  return buttons.reduce<Outcome>(({ screen }, button) => outcomeOf(screen, button, console), { screen: from });
}

const TRAIL_VIEW = { kind: 'trail' };

describe('on the trail', () => {
  it('starts at the camp', () => {
    expect(MOUNTAIN_AT_START).toEqual({ place: 'camp', view: TRAIL_VIEW });
  });

  it('follows the D-pad', () => {
    expect(press(['down', 'down']).screen).toEqual({ place: 'talk', view: TRAIL_VIEW });
    expect(press(['left']).screen.place).toBe('tent');
  });

  it('reads with A what the step has to say', () => {
    expect(press(['down', 'a']).screen).toEqual({ place: 'kasten', view: { kind: 'reading', page: 0 } });
    expect(press(['right', 'a']).screen).toEqual({ place: 'radio', view: { kind: 'reading', page: 0 } });
  });

  it('sets off down the trail with A at the camp, which has nothing to read', () => {
    expect(press(['a']).screen).toEqual({ place: 'kasten', view: TRAIL_VIEW });
  });

  it.each(['b', 'select', 'light'] as const)('is left alone by %s', (button) => {
    expect(press([button]).screen).toBe(MOUNTAIN_AT_START);
  });
});

describe('reading', () => {
  it('turns the page with A, then closes after the last one', () => {
    expect(press(['down', 'a', 'a']).screen.view).toEqual({ kind: 'reading', page: 1 });
    expect(press(['down', 'a', 'a', 'a']).screen).toEqual({ place: 'kasten', view: TRAIL_VIEW });
  });

  it('closes with B on any page', () => {
    expect(press(['down', 'a', 'b']).screen).toEqual({ place: 'kasten', view: TRAIL_VIEW });
  });

  it('goes on to the next step from its first page, without closing', () => {
    expect(press(['down', 'a', 'a', 'down']).screen).toEqual({
      place: 'talk',
      view: { kind: 'reading', page: 0 },
    });
  });

  it('steps over the camp, which has nothing to read', () => {
    expect(press(['down', 'a', 'up']).screen.place).toBe('summit');
    expect(press(['up', 'a', 'down']).screen.place).toBe('kasten');
  });

  it('stays on its page at both ends of the trail', () => {
    expect(press(['up', 'a', 'a', 'up']).screen).toEqual({ place: 'summit', view: { kind: 'reading', page: 1 } });
  });

  it.each([
    ['tent', 'left'],
    ['radio', 'right'],
  ] as const)('stays at the %s, which is not a step', (place, direction) => {
    expect(press([direction, 'a', 'down']).screen).toEqual({ place, view: { kind: 'reading', page: 0 } });
  });

  it('offers the video after the talk, and the mail after the radio', () => {
    expect(press(['down', 'down', 'a', 'a', 'a']).request).toEqual({ kind: 'watch-talk' });
    expect(press(['right', 'a', 'a', 'a']).request).toEqual({ kind: 'write-email' });
    expect(press(['left', 'a', 'a', 'a']).request).toBeUndefined();
  });

  it('asks for nothing before the last page', () => {
    expect(press(['down', 'down', 'a', 'a']).request).toBeUndefined();
  });
});

describe('the radio', () => {
  const LAST_PAGE = press(['right', 'a', 'a']).screen;

  it('stays open after A, which writes: the address is on it', () => {
    expect(press(['a'], LAST_PAGE).screen).toEqual(LAST_PAGE);
  });

  it('tells that the address is copied, until the visitor closes it', () => {
    const copied = withAddressCopied(LAST_PAGE);

    expect(copied.view).toEqual({ kind: 'reading', page: 1, isAddressCopied: true });
    expect(press(['b', 'a'], copied).screen.view).toEqual({ kind: 'reading', page: 0 });
  });

  it('tells nothing to a visitor who has already left it', () => {
    const left = press(['b'], LAST_PAGE).screen;
    const elsewhere = press(['down', 'a']).screen;

    expect(withAddressCopied(left)).toBe(left);
    expect(withAddressCopied(elsewhere)).toBe(elsewhere);
  });
});

describe('the menu', () => {
  it('opens with Start from anywhere, on the projects', () => {
    const onTheProjects = { kind: 'menu', choice: 'projects', isMusicOn: true };

    expect(press(['start']).screen.view).toEqual(onTheProjects);
    expect(press(['down', 'a', 'start']).screen.view).toEqual(onTheProjects);
  });

  it.each(['start', 'b'] as const)('closes with %s, where the visitor was', (button) => {
    expect(press(['down', 'start', button]).screen).toEqual({ place: 'kasten', view: TRAIL_VIEW });
  });

  it('goes round in both directions', () => {
    expect(press(['start', 'up']).screen.view).toMatchObject({ kind: 'menu', choice: 'back' });
    expect(press(['start', 'up', 'down']).screen.view).toMatchObject({ kind: 'menu', choice: 'projects' });
  });

  const choose = (choice: string) => {
    let { screen } = press(['start']);
    while (screen.view.kind === 'menu' && screen.view.choice !== choice) screen = press(['down'], screen).screen;
    return press(['a'], screen);
  };

  it.each([
    ['career', 'kasten'],
    ['about', 'tent'],
    ['contact', 'radio'],
  ] as const)('reads the %s at once, without walking', (choice, place) => {
    expect(choose(choice).screen).toEqual({ place, view: { kind: 'reading', page: 0 } });
  });

  it('asks for the other language, and stays open: its own words change too', () => {
    const { screen, request } = choose('language');

    expect(request).toEqual({ kind: 'change-language' });
    expect(screen.view).toMatchObject({ kind: 'menu', choice: 'language' });
  });

  it('asks for the wheel that leads to the other portfolios, and closes', () => {
    expect(choose('wheel')).toEqual({ screen: MOUNTAIN_AT_START, request: { kind: 'leave-for-the-wheel' } });
  });

  it('tells whether the music is on, as it is when the menu opens', () => {
    const silent = { ...CONSOLE, isMusicOn: () => false };

    expect(press(['start'], MOUNTAIN_AT_START, silent).screen.view).toMatchObject({ isMusicOn: false });
    expect(press(['start', 'a', 'b'], MOUNTAIN_AT_START, silent).screen.view).toMatchObject({ isMusicOn: false });
  });

  it('turns the music off then on again, without closing', () => {
    const off = choose('music');
    expect(off.request).toEqual({ kind: 'switch-music', isOn: false });
    expect(off.screen.view).toEqual({ kind: 'menu', choice: 'music', isMusicOn: false });

    const on = press(['a'], off.screen);
    expect(on.request).toEqual({ kind: 'switch-music', isOn: true });
    expect(on.screen.view).toEqual({ kind: 'menu', choice: 'music', isMusicOn: true });
  });

  it('goes back to the mountain', () => {
    expect(choose('back')).toEqual({ screen: MOUNTAIN_AT_START });
  });
});

describe('the projects', () => {
  const LISTED = press(['start', 'a']).screen;

  it('are two presses away, the first one chosen', () => {
    expect(LISTED.view).toEqual({ kind: 'projects', choice: SHOWN_PROJECTS[0] });
  });

  it('are five, one under the other', () => {
    expect(SHOWN_PROJECTS).toHaveLength(5);
    expect(press(['down', 'down'], LISTED).screen.view).toEqual({ kind: 'projects', choice: SHOWN_PROJECTS[2] });
    expect(press(['up'], LISTED).screen.view).toEqual({ kind: 'projects', choice: SHOWN_PROJECTS[4] });
  });

  it('are opened with A', () => {
    expect(press(['down', 'a'], LISTED)).toEqual({
      screen: MOUNTAIN_AT_START,
      request: { kind: 'open-project', project: SHOWN_PROJECTS[1] },
    });
  });

  it('go back to the menu with B, and to the mountain with Start', () => {
    expect(press(['b'], LISTED).screen.view).toMatchObject({ kind: 'menu', choice: 'projects' });
    expect(press(['start'], LISTED).screen.view).toEqual(TRAIL_VIEW);
  });
});
