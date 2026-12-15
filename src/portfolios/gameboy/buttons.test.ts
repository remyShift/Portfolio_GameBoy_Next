import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Buttons, createButtons, type Press } from './buttons';

describe('holding the buttons', () => {
  it('holds a button until its finger leaves it', () => {
    const buttons = createButtons();

    buttons.hold('finger', 'a');
    expect(buttons.held.get()).toEqual(['a']);

    buttons.release('finger');
    expect(buttons.held.get()).toEqual([]);
  });

  it('holds one button per finger, the last one pressed at the end', () => {
    const buttons = createButtons();

    buttons.hold('thumb', 'right');
    buttons.hold('finger', 'a');
    expect(buttons.held.get()).toEqual(['right', 'a']);

    buttons.release('thumb');
    expect(buttons.held.get()).toEqual(['a']);
  });

  it('lets a thumb slide from one button to another', () => {
    const buttons = createButtons();

    buttons.hold('thumb', 'right');
    buttons.hold('thumb', 'up');

    expect(buttons.held.get()).toEqual(['up']);
  });

  it('releases the button of a thumb that goes back between two of them without lifting', () => {
    const buttons = createButtons();

    buttons.hold('thumb', 'right');
    buttons.hold('thumb', null);
    expect(buttons.held.get()).toEqual([]);

    buttons.hold('thumb', 'up');
    expect(buttons.held.get()).toEqual(['up']);
  });

  it('keeps a button down while one of the two that hold it remains', () => {
    const buttons = createButtons();

    buttons.hold('finger', 'a');
    buttons.hold('Enter', 'a');
    expect(buttons.held.get()).toEqual(['a']);

    buttons.release('finger');
    expect(buttons.held.get()).toEqual(['a']);
  });

  it('lets go of everything at once', () => {
    const buttons = createButtons();

    buttons.hold('thumb', 'right');
    buttons.hold('finger', 'a');
    buttons.releaseAll();

    expect(buttons.held.get()).toEqual([]);
  });
});

describe('what the screen hears', () => {
  const LONG_ENOUGH_TO_REPEAT = 1000;
  let buttons: Buttons;
  let presses: Press[];

  beforeEach(() => {
    vi.useFakeTimers();
    buttons = createButtons();
    presses = [];
    buttons.onPress((press) => presses.push(press));
  });

  afterEach(() => vi.useRealTimers());

  const pressedButtons = () => presses.map(({ button }) => button);

  it('is each button pressed, once', () => {
    buttons.hold('finger', 'a');
    buttons.hold('Enter', 'a');
    buttons.release('finger');
    buttons.hold('thumb', 'b');
    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);

    expect(pressedButtons()).toEqual(['a', 'b']);
  });

  it('is nothing new when a finger moves without leaving its button', () => {
    buttons.hold('thumb', 'right');
    buttons.hold('thumb', 'right');

    expect(pressedButtons()).toEqual(['right']);
  });

  it('is a direction again and again for as long as it is held, after a moment', () => {
    buttons.hold('thumb', 'right');
    vi.advanceTimersByTime(200);
    expect(presses).toEqual([{ button: 'right', isRepeated: false }]);

    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);
    expect(presses.length).toBeGreaterThan(4);
    expect(presses.slice(1).every(({ button, isRepeated }) => button === 'right' && isRepeated)).toBe(true);
  });

  it('is nothing more once the direction is released', () => {
    buttons.hold('thumb', 'right');
    buttons.release('thumb');
    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);

    expect(pressedButtons()).toEqual(['right']);
  });

  it('keeps going in a direction while another button is pressed', () => {
    buttons.hold('thumb', 'right');
    vi.advanceTimersByTime(200);
    buttons.hold('finger', 'a');
    presses = [];
    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);

    expect(new Set(pressedButtons())).toEqual(new Set(['right']));
  });

  it('follows the last of two directions, then goes back to the first', () => {
    buttons.hold('ArrowRight', 'right');
    buttons.hold('ArrowUp', 'up');
    presses = [];
    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);
    expect(new Set(pressedButtons())).toEqual(new Set(['up']));

    buttons.release('ArrowUp');
    presses = [];
    vi.advanceTimersByTime(LONG_ENOUGH_TO_REPEAT);
    expect(new Set(pressedButtons())).toEqual(new Set(['right']));
  });
});

describe('tapping a button, for a screen reader or a focused button, which never hold it', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('presses it long enough to be seen, then releases it', () => {
    const buttons = createButtons();

    buttons.tap('start');
    expect(buttons.held.get()).toEqual(['start']);

    vi.advanceTimersByTime(1000);
    expect(buttons.held.get()).toEqual([]);
  });

  it('presses again at each tap', () => {
    const buttons = createButtons();
    const presses: Press[] = [];
    buttons.onPress((press) => presses.push(press));

    buttons.tap('a');
    vi.advanceTimersByTime(1000);
    buttons.tap('a');

    expect(presses).toHaveLength(2);
  });

  it('holds the button while taps keep coming, as the Enter key sends them', () => {
    const buttons = createButtons();

    buttons.tap('right');
    vi.advanceTimersByTime(100);
    buttons.tap('right');
    vi.advanceTimersByTime(100);

    expect(buttons.held.get()).toEqual(['right']);
  });
});
