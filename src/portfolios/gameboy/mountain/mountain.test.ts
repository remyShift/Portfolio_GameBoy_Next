import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Button, type Buttons, createButtons } from '../buttons';
import { climberAt, hasReached } from './climber';
import { createMountain, type Mountain } from './mountain';
import type { MountainRequest } from './mountainScreen';

const FRAME = 1 / 60;
const CONSOLE = { pageCount: () => 1, isMusicOn: () => true };

describe('the mountain played with the buttons', () => {
  let buttons: Buttons;
  let mountain: Mountain;

  beforeEach(() => {
    vi.useFakeTimers();
    buttons = createButtons();
    mountain = createMountain(CONSOLE);
    buttons.onPress(mountain.press);
  });

  afterEach(() => vi.useRealTimers());

  const letTimePass = (seconds: number) => {
    for (let passed = 0; passed < seconds; passed += FRAME) {
      vi.advanceTimersByTime(FRAME * 1000);
      mountain.advance(FRAME);
    }
  };
  const press = (...pressed: Button[]) => pressed.forEach((button) => mountain.press({ button, isRepeated: false }));
  const place = () => mountain.screen.get().place;

  it('walks one step for a short press', () => {
    buttons.hold('thumb', 'down');
    letTimePass(0.1);
    buttons.release('thumb');
    letTimePass(2);

    expect(place()).toBe('kasten');
    expect(mountain.climber.get()).toEqual(climberAt('kasten'));
  });

  it('keeps walking for as long as the D-pad is held, one step after the other', () => {
    buttons.hold('thumb', 'down');
    letTimePass(0.1);
    expect(place()).toBe('kasten');

    letTimePass(0.9);
    expect(place()).not.toBe('kasten');
    expect(place()).not.toBe('maximo');

    letTimePass(6);
    expect(place()).toBe('maximo');
  });

  it('never leaves the climber behind while the D-pad is held', () => {
    buttons.hold('thumb', 'down');
    for (let frame = 0; frame < 200; frame += 1) {
      letTimePass(FRAME);
      expect(Math.abs(mountain.climber.get().along - climberAt(place()).along)).toBeLessThanOrEqual(1);
    }
  });

  it('stops at the next step when the thumb goes back to the middle without lifting', () => {
    buttons.hold('thumb', 'down');
    letTimePass(0.6);
    const next = place();
    buttons.hold('thumb', null);
    letTimePass(3);

    expect(place()).toBe(next);
    expect(hasReached(mountain.climber.get(), next)).toBe(true);
  });

  it('does not wait for the climber when the visitor presses again', () => {
    press('down', 'down');

    expect(place()).toBe('talk');
  });

  it('goes through a menu as fast as the D-pad repeats, wherever the climber is', () => {
    press('down', 'start');
    mountain.press({ button: 'down', isRepeated: true });

    expect(mountain.screen.get().view).toMatchObject({ kind: 'menu', choice: 'career' });
  });

  it('passes on what the visitor asks for, until nobody listens', () => {
    const requests: MountainRequest[] = [];
    const stopListening = mountain.onRequest((request) => requests.push(request));

    press('start', 'a', 'a');
    expect(requests).toEqual([{ kind: 'open-project', project: 'e-commerce' }]);

    stopListening();
    press('start', 'a', 'a');
    expect(requests).toHaveLength(1);
  });

  it('changes nothing on the screen for a button that does nothing', () => {
    const onChange = vi.fn();
    mountain.screen.subscribe(onChange);

    press('b', 'select', 'light');

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('the mountain told in fewer pages', () => {
  it('goes back to the last page that there is', () => {
    let pageCount = 3;
    const mountain = createMountain({ ...CONSOLE, pageCount: () => pageCount });
    for (const button of ['down', 'a', 'a', 'a'] as const) mountain.press({ button, isRepeated: false });

    pageCount = 2;
    mountain.stayWithinPages();

    expect(mountain.screen.get()).toEqual({ place: 'kasten', view: { kind: 'reading', page: 1 } });
  });
});
