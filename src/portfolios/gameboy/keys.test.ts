import { describe, expect, it } from 'vitest';
import { canPlayAt, JOURNEY_LENGTH } from './journey';
import { buttonUnder } from './keys';

const SCROLLS = Array.from({ length: 101 }, (_, step) => (step / 100) * JOURNEY_LENGTH);

describe('the keys of the console', () => {
  const PLAYING = SCROLLS.find(canPlayAt) ?? 0;

  it.each([
    ['ArrowUp', 'up'],
    ['ArrowDown', 'down'],
    ['ArrowLeft', 'left'],
    ['ArrowRight', 'right'],
    ['Enter', 'a'],
    ['Backspace', 'b'],
    ['Escape', 'start'],
    ['s', 'select'],
    ['S', 'select'],
  ] as const)('presses with %s the button %s', (key, button) => {
    expect(buttonUnder(key, PLAYING)).toBe(button);
  });

  it.each(['PageUp', 'PageDown', ' ', 'Tab', 'Home', 'End'])(
    'leaves %j to the browser, which can always move on from there',
    (key) => {
      expect(buttonUnder(key, PLAYING)).toBeNull();
    },
  );

  it('presses nothing before or after, where the arrows scroll the page and turn the console', () => {
    expect(buttonUnder('ArrowRight', 0)).toBeNull();
    expect(buttonUnder('ArrowDown', JOURNEY_LENGTH)).toBeNull();
  });
});
