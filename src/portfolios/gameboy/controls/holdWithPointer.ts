import type { MouseEvent, PointerEvent } from 'react';
import type { Button, Buttons } from '../buttons';

/** What an element listens to so that fingers and the mouse hold the button under them, each on its own. */
export function holdWithPointer(buttons: Buttons, buttonUnder: (event: PointerEvent<HTMLElement>) => Button | null) {
  const hold = (event: PointerEvent<HTMLElement>) => {
    const button = buttonUnder(event);
    if (button) buttons.hold(sourceOf(event), button);
  };
  const release = (event: PointerEvent<HTMLElement>) => buttons.release(sourceOf(event));

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      hold(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) hold(event);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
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
