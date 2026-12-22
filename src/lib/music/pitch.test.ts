import { describe, expect, it } from 'vitest';
import { frequencyOf } from './pitch';

describe('the pitch of a key', () => {
  it.each([
    ['A4', 440],
    ['A5', 880],
    ['C4', 261.63],
    ['B3', 246.94],
    ['F#5', 739.99],
  ])('tunes %s to %d Hz', (key, frequency) => {
    expect(frequencyOf(key)).toBeCloseTo(frequency, 1);
  });

  it.each(['H4', 'A', 'Bb4', 'hat'])('refuses what is not a key: %s', (key) => {
    expect(() => frequencyOf(key)).toThrow(key);
  });
});
