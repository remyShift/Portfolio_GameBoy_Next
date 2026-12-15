import { describe, expect, it } from 'vitest';
import { PALETTES, SCREEN_AT_START, type ScreenState, screenAfter } from './screen';

describe('the buttons of the screen itself', () => {
  it('starts lit', () => {
    expect(SCREEN_AT_START.isLit).toBe(true);
  });

  it('goes out, then lights up again, with the light button', () => {
    const out = screenAfter(SCREEN_AT_START, 'light');

    expect(out.isLit).toBe(false);
    expect(screenAfter(out, 'light')).toEqual(SCREEN_AT_START);
  });

  it('goes through every palette with Select, then back to the first', () => {
    const screens = PALETTES.reduce<ScreenState[]>(
      (shown) => [...shown, screenAfter(shown.at(-1) ?? SCREEN_AT_START, 'select')],
      [SCREEN_AT_START],
    );

    expect(new Set(screens.map(({ palette }) => palette)).size).toBe(PALETTES.length);
    expect(screens.at(-1)).toEqual(SCREEN_AT_START);
  });

  it('is left alone by the other buttons', () => {
    expect(screenAfter(SCREEN_AT_START, 'a')).toBe(SCREEN_AT_START);
  });
});
