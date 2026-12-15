export interface AfterClick {
  /** Runs at once, or at the end of the click when a finger or the mouse is down. */
  run: (action: () => void) => void;
  stop: () => void;
}

/**
 * Why: a phone refuses to open a tab or another app for a finger that has just gone down. It waits for the whole click,
 * which never comes if the finger slides away or scrolls.
 */
export function createAfterClick(): AfterClick {
  const listening = new AbortController();
  let isPointerDown = false;
  let waiting: (() => void) | undefined;

  const listen = (event: 'pointerdown' | 'pointerup' | 'pointercancel' | 'click', listener: () => void) =>
    // Why: heard on its way down, before the element that may ask for something.
    window.addEventListener(event, listener, { capture: event === 'pointerdown', signal: listening.signal });

  listen('pointerdown', () => {
    isPointerDown = true;
    waiting = undefined;
  });
  listen('pointerup', () => {
    isPointerDown = false;
  });
  listen('pointercancel', () => {
    isPointerDown = false;
    waiting = undefined;
  });
  listen('click', () => {
    waiting?.();
    waiting = undefined;
  });

  return {
    run: (action) => {
      if (isPointerDown) waiting = action;
      else action();
    },
    stop: () => listening.abort(),
  };
}
