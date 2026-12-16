import { type MouseEvent, type PointerEvent, useRef } from 'react';

// In pixels. A finger that taps always moves a little.
const FURTHEST_MOVE_OF_A_TAP = 10;

/**
 * What an element listens to so that a tap presses it once, and a finger that scrolls does not.
 * Why: Safari sends no click for a tap that follows another one closely. The finger that goes up tells it as well.
 */
export function usePointerTap(onTap: (event: MouseEvent<HTMLElement>) => void) {
  const downAtRef = useRef<{ x: number; y: number } | null>(null);
  const isAnsweredRef = useRef(false);

  return {
    onPointerDown: ({ button, clientX, clientY }: PointerEvent<HTMLElement>) => {
      downAtRef.current = button === 0 ? { x: clientX, y: clientY } : null;
      isAnsweredRef.current = false;
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      const downAt = downAtRef.current;
      downAtRef.current = null;
      if (!downAt || Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) > FURTHEST_MOVE_OF_A_TAP) return;
      isAnsweredRef.current = true;
      onTap(event);
    },
    // The browser takes a finger back when it scrolls the page.
    onPointerCancel: () => {
      downAtRef.current = null;
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      const isFromPointer = event.detail > 0;
      if (isFromPointer && !isAnsweredRef.current) onTap(event);
      isAnsweredRef.current = false;
    },
  };
}
