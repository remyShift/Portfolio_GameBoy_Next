import { describe, expect, it } from 'vitest';
import { FOGGED, type Glass, glassAfter, isClear, isFoggingUp, wipe } from './fog';

/** As a hand does it: back and forth, one width of the glass after the other. */
const wipedTwice = wipe(wipe(FOGGED, 1), 1);

describe('the glass of a fridge', () => {
  it('hides the product at first', () => {
    expect(isClear(FOGGED)).toBe(false);
  });

  it('shows the product once a hand has gone back and forth on it', () => {
    expect(isClear(wipe(FOGGED, 0.5))).toBe(false);
    expect(isClear(wipedTwice)).toBe(true);
  });

  it('stays as it is for a few seconds, then the fog comes back little by little', () => {
    expect(isFoggingUp(glassAfter(wipedTwice, 4))).toBe(false);
    expect(isFoggingUp(glassAfter(wipedTwice, 6))).toBe(true);
    expect(isClear(glassAfter(wipedTwice, 6))).toBe(true);
  });

  it('is fogged again when nobody touches it for long', () => {
    expect(glassAfter(wipedTwice, 30)).toEqual(FOGGED);
  });

  it('waits again each time a hand comes back', () => {
    const touchedAgain = wipe(glassAfter(wipedTwice, 6), 0.1);

    expect(isFoggingUp(glassAfter(touchedAgain, 4))).toBe(false);
  });

  it('has nothing to fog up when nobody touched it', () => {
    const untouched: Glass = glassAfter(FOGGED, 100);

    expect(isFoggingUp(untouched)).toBe(false);
  });
});
