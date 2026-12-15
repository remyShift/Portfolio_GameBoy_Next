import type { Button } from './buttons';
import { canPlayAt } from './journey';

// Page Up, Page Down, Space and Tab stay out of this list: they are the way out of the console.
const BUTTONS_BY_KEY: ReadonlyMap<string, Button> = new Map([
  ['ArrowUp', 'up'],
  ['ArrowDown', 'down'],
  ['ArrowLeft', 'left'],
  ['ArrowRight', 'right'],
  ['Enter', 'a'],
  ['Backspace', 'b'],
  ['Escape', 'start'],
  ['s', 'select'],
  ['S', 'select'],
]);

/** The button that a key presses, if any. */
export function buttonUnder(key: string, scrolled: number): Button | null {
  return canPlayAt(scrolled) ? (BUTTONS_BY_KEY.get(key) ?? null) : null;
}
