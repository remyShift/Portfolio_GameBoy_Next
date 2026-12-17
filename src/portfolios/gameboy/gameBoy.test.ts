import { beforeEach, describe, expect, it } from 'vitest';
import { musicSwitch } from '@/lib/audioSettings';
import type { Button } from './buttons';
import { createGameBoy, type GameBoy } from './gameBoy';
import { mountainCopyIn } from './mountain/copy';

const LONG_ENOUGH_TO_LAND = 10;

function press({ buttons }: GameBoy, ...pressed: Button[]) {
  for (const button of pressed) {
    buttons.hold('finger', button);
    buttons.release('finger');
  }
}

describe('the buttons of the console', () => {
  it('play on the screen', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'down');

    expect(gameBoy.mountain.screen.get().place).toBe('kasten');
  });

  it('do nothing on a screen that is off, until it lights up again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe('camp');

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe('kasten');
  });
});

describe('the music of the console', () => {
  beforeEach(() => musicSwitch.switchTo(true));

  it.each(['a', 'down', 'start', 'light'] as const)('starts with the first button pressed, here %s', (button) => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    expect(gameBoy.music.state.get()).toBe('silent');

    press(gameBoy, button);

    expect(gameBoy.music.state.get()).toBe('playing');
  });

  it('is turned off from the menu, which tells so when it opens again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'start', 'down', 'down', 'down', 'down', 'a');
    expect(gameBoy.music.state.get()).toBe('silent');

    press(gameBoy, 'start', 'start');
    expect(gameBoy.mountain.screen.get().view).toMatchObject({ kind: 'menu', isMusicOn: false });
  });
});

describe('the cartridges of the console', () => {
  let gameBoy: GameBoy;

  beforeEach(() => {
    gameBoy = createGameBoy(mountainCopyIn('en'));
  });

  const insert = () => {
    gameBoy.cartridges.pressCartridge('enigma');
    gameBoy.cartridges.advance(LONG_ENOUGH_TO_LAND);
  };

  it('go in from the menu too', () => {
    press(gameBoy, 'start', 'a', 'down', 'a');

    expect(gameBoy.cartridges.deck.get().wanted).toBe('kasten');
  });

  it('take the buttons, and give them back with the mountain as it was', () => {
    press(gameBoy, 'down', 'a');
    const left = gameBoy.mountain.screen.get();

    insert();
    press(gameBoy, 'a', 'right', 'b');
    expect(gameBoy.mountain.screen.get()).toBe(left);

    press(gameBoy, 'b');
    expect(gameBoy.mountain.screen.get().view).toEqual({ kind: 'trail' });
  });

  it('go out with Start, which opens the menu of the mountain', () => {
    insert();
    press(gameBoy, 'start');

    expect(gameBoy.cartridges.deck.get().wanted).toBeNull();
    expect(gameBoy.mountain.screen.get().view).toMatchObject({ kind: 'menu', choice: 'projects' });
  });

  it('turn the screen on when a project starts', () => {
    press(gameBoy, 'light');
    insert();

    expect(gameBoy.screen.get().isLit).toBe(true);
  });
});

describe('the words of the console in another language', () => {
  const SHORTER = mountainCopyIn('en');
  const LONGER = mountainCopyIn('fr');
  let gameBoy: GameBoy;

  beforeEach(() => {
    gameBoy = createGameBoy(LONGER);
  });

  it('change where the visitor is: the same place, and the same page', () => {
    press(gameBoy, 'down', 'a', 'a');
    const left = gameBoy.mountain.screen.get();

    gameBoy.translate(SHORTER);

    expect(gameBoy.copy.get()).toBe(SHORTER);
    expect(gameBoy.mountain.screen.get()).toBe(left);
  });

  it('leave the cartridge in the slot, on its last page when it takes fewer of them', () => {
    gameBoy.cartridges.pressCartridge('kasten');
    gameBoy.cartridges.advance(LONG_ENOUGH_TO_LAND);
    press(gameBoy, 'a', 'right', 'right', 'right');
    expect(gameBoy.cartridges.screen.get()?.view).toEqual({
      kind: 'reading',
      page: LONGER.cartridges.kasten.length - 1,
    });

    gameBoy.translate(SHORTER);

    expect(gameBoy.cartridges.screen.get()).toEqual({
      project: 'kasten',
      view: { kind: 'reading', page: SHORTER.cartridges.kasten.length - 1 },
    });
  });

  it.each([
    { pages: 'as many', pressed: ['a'] },
    { pages: 'fewer', pressed: ['a', 'right', 'right', 'right'] },
  ] as const)('leave the light off when the text in view takes $pages pages', ({ pressed }) => {
    gameBoy.cartridges.pressCartridge('kasten');
    gameBoy.cartridges.advance(LONG_ENOUGH_TO_LAND);
    press(gameBoy, ...pressed, 'light');
    expect(gameBoy.screen.get().isLit).toBe(false);

    gameBoy.translate(SHORTER);

    expect(gameBoy.screen.get().isLit).toBe(false);
  });

  it('count their own pages from then on', () => {
    gameBoy.translate(SHORTER);
    gameBoy.cartridges.pressCartridge('kasten');
    gameBoy.cartridges.advance(LONG_ENOUGH_TO_LAND);

    press(gameBoy, 'a', 'right', 'right', 'right', 'right');

    expect(gameBoy.cartridges.screen.get()?.view).toEqual({
      kind: 'reading',
      page: SHORTER.cartridges.kasten.length - 1,
    });
  });
});
