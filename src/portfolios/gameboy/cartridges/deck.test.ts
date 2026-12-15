import { describe, expect, it } from 'vitest';
import type { ShownProject } from '../mountain/mountainScreen';
import {
  type Deck,
  DECK_AT_START,
  ejectCartridge,
  insertedIn,
  isDeckStill,
  moveCartridges,
  pressCartridge,
} from './deck';

const A_FRAME = 1 / 60;

function press(...projects: ShownProject[]): Deck {
  return projects.reduce(pressCartridge, DECK_AT_START);
}

function settle(deck: Deck): Deck {
  let moved = deck;
  while (!isDeckStill(moved)) moved = moveCartridges(moved, A_FRAME);
  return moved;
}

describe('the cartridges', () => {
  it('all wait around the console at the start', () => {
    expect(insertedIn(DECK_AT_START)).toBeNull();
    expect(isDeckStill(DECK_AT_START)).toBe(true);
  });

  it('change nothing while they are still', () => {
    const inserted = settle(press('kasten'));

    expect(moveCartridges(DECK_AT_START, A_FRAME)).toBe(DECK_AT_START);
    expect(moveCartridges(inserted, A_FRAME)).toBe(inserted);
  });

  it('go in when pressed, after a flight', () => {
    const pressed = press('kasten');

    expect(insertedIn(moveCartridges(pressed, A_FRAME))).toBeNull();
    expect(insertedIn(settle(pressed))).toBe('kasten');
  });

  it('come out when pressed once in', () => {
    const inserted = settle(press('kasten'));
    const pressedAgain = pressCartridge(inserted, 'kasten');

    expect(insertedIn(pressedAgain)).toBeNull();
    expect(settle(pressedAgain)).toEqual(DECK_AT_START);
  });

  it('go in all the same when pressed twice in a row', () => {
    const flying = moveCartridges(press('kasten'), A_FRAME);

    expect(insertedIn(settle(pressCartridge(flying, 'kasten')))).toBe('kasten');
  });

  it('come out with the button, even on their way in', () => {
    const flying = moveCartridges(press('kasten'), A_FRAME);

    expect(settle(ejectCartridge(flying))).toEqual(DECK_AT_START);
  });
});

describe('one cartridge after another', () => {
  it('leaves the slot to the last one pressed', () => {
    const flying = moveCartridges(press('kasten'), A_FRAME);

    expect(insertedIn(settle(pressCartridge(flying, 'enigma')))).toBe('enigma');
    expect(settle(pressCartridge(flying, 'enigma')).travels.kasten).toBe(0);
  });

  it('waits for the slot to be free', () => {
    const inserted = settle(press('kasten'));
    let deck = pressCartridge(inserted, 'enigma');

    deck = moveCartridges(deck, A_FRAME);
    expect(deck.travels.kasten).toBeLessThan(1);
    expect(deck.travels.enigma).toBe(0);

    while (deck.travels.enigma === 0) deck = moveCartridges(deck, A_FRAME);
    expect(deck.travels.kasten).toBeLessThan(0.5);
  });

  it('turns back one that was leaving', () => {
    const leaving = moveCartridges(ejectCartridge(settle(press('kasten'))), A_FRAME);

    expect(insertedIn(settle(pressCartridge(leaving, 'kasten')))).toBe('kasten');
  });

  it('changes them at once without any flight', () => {
    const inserted = settle(press('kasten'));

    expect(insertedIn(moveCartridges(pressCartridge(inserted, 'enigma'), Infinity))).toBe('enigma');
  });
});
