import type { Button } from './buttons';

export interface ScreenState {
  /** The colour that replaces all the others, or none. */
  tint: string | null;
  isLit: boolean;
}

const GREEN = '#b5d334';
const PINK = '#f0a5a0';

export const TINTS: readonly ScreenState['tint'][] = [null, GREEN, PINK];
export const SCREEN_AT_START: ScreenState = { tint: null, isLit: true };

/** What the console does to its screen whatever is on it: Select changes the tint, the light turns it on or off. */
export function screenAfter(screen: ScreenState, button: Button): ScreenState {
  if (button === 'light') return { ...screen, isLit: !screen.isLit };
  if (button === 'select' && screen.isLit) return { ...screen, tint: tintAfter(screen.tint) };
  return screen;
}

function tintAfter(tint: ScreenState['tint']): ScreenState['tint'] {
  return TINTS[TINTS.indexOf(tint) + 1] ?? null;
}
