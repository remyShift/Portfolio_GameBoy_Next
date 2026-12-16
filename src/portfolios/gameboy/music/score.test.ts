import { describe, expect, it } from 'vitest';
import { strikesOf } from './score';

describe('a part of the score', () => {
  it('strikes a key on each step that names one', () => {
    expect(strikesOf('E4 G4')).toEqual([
      { key: 'E4', step: 0, steps: 1 },
      { key: 'G4', step: 1, steps: 1 },
    ]);
  });

  it('holds a key on the steps that follow with a dash', () => {
    expect(strikesOf('E4 - - G4')).toEqual([
      { key: 'E4', step: 0, steps: 3 },
      { key: 'G4', step: 3, steps: 1 },
    ]);
  });

  it('is silent on a dot', () => {
    expect(strikesOf('. E4 . .')).toEqual([{ key: 'E4', step: 1, steps: 1 }]);
  });

  it('is written in bars, which a key can be held across', () => {
    expect(strikesOf('. E4 | - G4')).toEqual([
      { key: 'E4', step: 1, steps: 2 },
      { key: 'G4', step: 3, steps: 1 },
    ]);
  });
});
