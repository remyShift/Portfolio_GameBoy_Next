import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Button, type Buttons, createButtons } from '../buttons';
import PushButton from './PushButton';

describe('pressing a button laid over the console', () => {
  let buttons: Buttons;
  let presses: Button[];

  beforeEach(() => {
    // jsdom captures no pointer. A phone captures the finger by itself.
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {}, hasPointerCapture: () => true });
    buttons = createButtons();
    presses = [];
    buttons.onPress(({ button }) => presses.push(button));
  });

  const buttonWhen = (stage: 'playing' | 'travelling') => (
    <PushButton button="a" buttons={buttons} isReadyToPlay={stage === 'playing'} label="A" style={{}} />
  );
  const fingerDown = () => fireEvent.pointerDown(screen.getByRole('button'), { pointerId: 1, button: 0 });
  const fingerUp = () => {
    fireEvent.pointerUp(screen.getByRole('button'), { pointerId: 1 });
    fireEvent.click(screen.getByRole('button'), { detail: 1 });
  };

  it('holds it from the moment a finger is down where one plays', () => {
    render(buttonWhen('playing'));

    fingerDown();
    expect(buttons.held.get()).toEqual(['a']);
    fingerUp();

    expect(buttons.held.get()).toEqual([]);
    expect(presses).toEqual(['a']);
  });

  it('waits for the whole click while the console travels: the finger may be scrolling', () => {
    render(buttonWhen('travelling'));

    fingerDown();
    expect(presses).toEqual([]);
    fingerUp();

    expect(presses).toEqual(['a']);
  });

  it('answers a finger that follows another too closely for Safari to send a click', () => {
    render(buttonWhen('travelling'));

    fingerDown();
    fireEvent.pointerUp(screen.getByRole('button'), { pointerId: 1 });

    expect(presses).toEqual(['a']);
  });

  it('leaves the finger that the browser takes to scroll the page', () => {
    render(buttonWhen('travelling'));

    fingerDown();
    fireEvent.pointerCancel(screen.getByRole('button'), { pointerId: 1 });
    fireEvent.pointerUp(screen.getByRole('button'), { pointerId: 1 });

    expect(presses).toEqual([]);
  });

  describe('after a flick of the page', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const tapWithoutClick = () => {
      fingerDown();
      fireEvent.pointerUp(screen.getByRole('button'), { pointerId: 1 });
    };

    it('leaves the finger that only stops the page, which Android tells and iOS does not', () => {
      render(buttonWhen('travelling'));

      fireEvent.scroll(window);
      vi.advanceTimersByTime(20);
      tapWithoutClick();

      expect(presses).toEqual([]);
    });

    it('answers again once the page stands still', () => {
      render(buttonWhen('travelling'));

      fireEvent.scroll(window);
      vi.advanceTimersByTime(200);
      tapWithoutClick();

      expect(presses).toEqual(['a']);
    });
  });

  describe('slid further than a tap, to turn the console', () => {
    const slide = (clientX: number) => fireEvent.pointerMove(screen.getByRole('button'), { pointerId: 1, clientX });

    it('is not pressed, even when the browser sends a click', () => {
      render(buttonWhen('travelling'));

      fingerDown();
      fireEvent.pointerUp(screen.getByRole('button'), { pointerId: 1, clientX: 80 });
      fireEvent.click(screen.getByRole('button'), { detail: 1 });

      expect(presses).toEqual([]);
    });

    it('is not pressed by a pointer that comes back to it', () => {
      render(buttonWhen('travelling'));

      fingerDown();
      slide(80);
      slide(0);
      fingerUp();

      expect(presses).toEqual([]);
    });

    it('is not pressed when the console takes the pointer before it goes up', () => {
      render(buttonWhen('travelling'));

      fingerDown();
      slide(80);
      fireEvent.click(screen.getByRole('button'), { detail: 1 });

      expect(presses).toEqual([]);
    });

    it('answers the next tap', () => {
      render(buttonWhen('travelling'));

      fingerDown();
      slide(80);
      fingerUp();
      fingerDown();
      fingerUp();

      expect(presses).toEqual(['a']);
    });
  });

  it.each([
    ['playing', 'travelling'],
    ['travelling', 'playing'],
  ] as const)('presses once when the console goes from %s to %s under the finger', (before, after) => {
    const { rerender } = render(buttonWhen(before));

    fingerDown();
    rerender(buttonWhen(after));
    fingerUp();

    expect(presses).toEqual(['a']);
  });

  it.each(['playing', 'travelling'] as const)('answers the keyboard and the screen readers while %s', (stage) => {
    render(buttonWhen(stage));

    fireEvent.click(screen.getByRole('button'), { detail: 0 });

    expect(presses).toEqual(['a']);
  });
});
