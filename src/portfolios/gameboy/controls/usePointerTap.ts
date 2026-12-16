import { type MouseEvent, type PointerEvent, useEffect, useRef } from 'react';

// In pixels. A finger that taps always moves a little.
const FURTHEST_MOVE_OF_A_TAP = 10;
// A page that glides tells it at nearly every frame.
const MILLISECONDS_TO_STAND_STILL = 100;

/**
 * What an element listens to so that a tap presses it once, and a finger that scrolls does not.
 * Why: Safari sends no click for a tap that follows another one closely. The finger that goes up tells it as well.
 */
export function usePointerTap(onTap: (event: MouseEvent<HTMLElement>) => void) {
  const downAtRef = useRef<{ x: number; y: number } | null>(null);
  const isAnsweredRef = useRef(false);
  const isPageGliding = usePageGliding();

  return {
    onPointerDown: ({ button, clientX, clientY }: PointerEvent<HTMLElement>) => {
      // Why: Android tells of the finger that only stops a page still gliding after a flick. It sends no click for it.
      downAtRef.current = button === 0 && !isPageGliding() ? { x: clientX, y: clientY } : null;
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

/** Returns what tells whether the page is scrolling at this moment. */
function usePageGliding(): () => boolean {
  const scrolledAtRef = useRef(-Infinity);

  useEffect(() => {
    const listening = new AbortController();
    const noteScroll = () => {
      scrolledAtRef.current = performance.now();
    };
    window.addEventListener('scroll', noteScroll, { passive: true, signal: listening.signal });
    return () => listening.abort();
  }, []);

  return () => performance.now() - scrolledAtRef.current < MILLISECONDS_TO_STAND_STILL;
}
