import type { Button } from './buttons';

/** The four shades of a GameBoy screen, from the darkest to the lightest. */
export type Palette = readonly [string, string, string, string];

export interface ScreenState {
  palette: Palette;
  isLit: boolean;
}

const OLIVE: Palette = ['#1f3018', '#4c6b34', '#8fa84e', '#d3dd9a'];
const WINE: Palette = ['#2b1216', '#7c3038', '#cf8f78', '#f5e1cb'];
const GREY: Palette = ['#1b1c1f', '#55585e', '#a3a6a8', '#e9e8e1'];

export const PALETTES: readonly Palette[] = [OLIVE, WINE, GREY];
export const SCREEN_AT_START: ScreenState = { palette: OLIVE, isLit: true };

/** What the console does to its screen whatever is on it: Select changes the palette, the light turns it on or off. */
export function screenAfter(screen: ScreenState, button: Button): ScreenState {
  if (button === 'light') return { ...screen, isLit: !screen.isLit };
  if (button === 'select') return { ...screen, palette: paletteAfter(screen.palette) };
  return screen;
}

function paletteAfter(palette: Palette): Palette {
  return PALETTES[PALETTES.indexOf(palette) + 1] ?? OLIVE;
}
