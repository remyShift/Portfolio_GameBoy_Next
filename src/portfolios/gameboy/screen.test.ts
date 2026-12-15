import { describe, expect, it } from 'vitest';
import { SCREEN_AT_START, type ScreenState, screenAfter, TINTS } from './screen';

describe('the buttons of the screen itself', () => {
  it('starts lit', () => {
    expect(SCREEN_AT_START.isLit).toBe(true);
  });

  it('goes out, then lights up again, with the light button', () => {
    const out = screenAfter(SCREEN_AT_START, 'light');

    expect(out.isLit).toBe(false);
    expect(screenAfter(out, 'light')).toEqual(SCREEN_AT_START);
  });

  it('starts in full colour', () => {
    expect(SCREEN_AT_START.tint).toBeNull();
  });

  it('goes through every tint with Select, then back to full colour', () => {
    const screens = TINTS.reduce<ScreenState[]>(
      (shown) => [...shown, screenAfter(shown.at(-1) ?? SCREEN_AT_START, 'select')],
      [SCREEN_AT_START],
    );

    expect(screens.slice(0, -1).map(({ tint }) => tint)).toEqual(TINTS);
    expect(screens.at(-1)).toEqual(SCREEN_AT_START);
  });

  it('keeps its tint while it is off, when nobody sees it change', () => {
    const out = screenAfter(SCREEN_AT_START, 'light');

    expect(screenAfter(out, 'select')).toBe(out);
  });

  it('is left alone by the other buttons', () => {
    expect(screenAfter(SCREEN_AT_START, 'a')).toBe(SCREEN_AT_START);
  });
});
