import { type MouseEvent, type PointerEvent, useRef } from 'react';
import { KEEPS_POINTER } from '@/scene/followDrag';
import type { Button, Buttons } from '../buttons';
import { usePointerTap } from './usePointerTap';

interface PointerPress {
  buttons: Buttons;
  /** Where one plays, a finger holds the button under it. On the way there it may be scrolling: only a tap presses. */
  isReadyToPlay: boolean;
  buttonUnder: (event: MouseEvent<HTMLElement>) => Button | null;
}

/** What an element listens to so that each finger, and the mouse, presses the button under it, once. */
export function usePointerPress({ buttons, isReadyToPlay, buttonUnder }: PointerPress) {
  // Why: the console can arrive where one plays, or leave, while the finger is down.
  const isHoldingRef = useRef(false);
  const hold = (event: PointerEvent<HTMLElement>) => buttons.hold(sourceOf(event), buttonUnder(event));
  const release = (event: PointerEvent<HTMLElement>) => buttons.release(sourceOf(event));

  const tap = usePointerTap((event) => {
    const button = buttonUnder(event);
    if (!isHoldingRef.current && button) buttons.tap(button);
  });

  return {
    ...tap,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      tap.onPointerDown(event);
      isHoldingRef.current = isReadyToPlay;
      if (event.button !== 0 || !isReadyToPlay) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      hold(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      tap.onPointerMove(event);
      // Why: a phone captures the finger by itself, even when the button does not hold it.
      if (isHoldingRef.current && event.currentTarget.hasPointerCapture(event.pointerId)) hold(event);
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      release(event);
      tap.onPointerUp(event);
    },
    onPointerCancel: (event: PointerEvent<HTMLElement>) => {
      release(event);
      tap.onPointerCancel();
    },
    onLostPointerCapture: release,
    ...(isReadyToPlay && KEEPS_POINTER),
    ...WITHOUT_FOCUS_NOR_MENU,
  };
}

export const WITHOUT_FOCUS_NOR_MENU = {
  // Why: a button clicked with the mouse would keep the focus, and Enter would press it again instead of A.
  onMouseDown: preventDefault,
  // Why: Android opens a menu under a finger that stays down.
  onContextMenu: preventDefault,
};

function preventDefault(event: MouseEvent) {
  event.preventDefault();
}

function sourceOf({ pointerId }: PointerEvent): string {
  return `pointer ${pointerId}`;
}
