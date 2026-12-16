import { describe, expect, it } from 'vitest';
import { canSkipWith } from './skipKeys';

describe('the keys that skip the wheel', () => {
  it.each([' ', 'Enter', 'Escape', 'Tab', 'ArrowDown', 'PageDown', 'a', 'é'])(
    'are those one presses to go on: "%s"',
    (key) => {
      expect(canSkipWith(key)).toBe(true);
    },
  );

  it.each(['Shift', 'Control', 'Meta', 'Alt', 'CapsLock', 'F5', 'F12', 'AudioVolumeUp', 'Unidentified'])(
    'leave %s to the browser and the computer',
    (key) => {
      expect(canSkipWith(key)).toBe(false);
    },
  );
});
