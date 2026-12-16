/** A move of the pointer, in pixels. */
export interface Drag {
  x: number;
  y: number;
}

interface DragListeners {
  /** Asked when the pointer goes down. */
  canDrag: () => boolean;
  onHold: () => void;
  onDrag: (drag: Drag) => void;
  onLetGo: () => void;
}

interface Gesture {
  start: Drag;
  last: Drag;
  /** How far it has to go before it drags. */
  slack: number;
  /** Whether it is ours rather than one that scrolls the page. Unknown until a finger or a pen has moved a little. */
  isOurs: boolean;
  isDragging: boolean;
}

/** In pixels. A finger that taps always moves a little. */
export const FURTHEST_MOVE_OF_A_TAP = 10;
/** What an element says when it follows the pointer itself, from the moment it goes down. */
export const KEEPS_POINTER = { 'data-keeps-pointer': true };

// Why: a phone starts to scroll after about 10 px, and nothing takes the finger back from it then.
const ENOUGH_TO_TELL_WHERE_IT_GOES = 3;

/**
 * Follows the pointer from the moment it presses the element until it lets go. A finger that starts up or down scrolls the
 * page, and what is pressed by a tap still is. Returns what stops listening.
 */
export function followDrag(element: HTMLElement, { canDrag, onHold, onDrag, onLetGo }: DragListeners): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  let gesture: Gesture | null = null;

  const hold = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || isKept(event) || !canDrag()) return;
    gesture = gestureFrom(event);
    onHold();
  };
  const letGo = ({ isPrimary }: PointerEvent) => {
    if (!isPrimary || !gesture) return;
    gesture = null;
    onLetGo();
  };
  const move = (event: PointerEvent) => {
    if (!event.isPrimary || !gesture) return;
    const at = placeOf(event);
    const next = gestureAfter(gesture, at);
    if (next === 'scrolls') return letGo(event);

    // Why: not before. The button under the pointer would never hear that it goes up.
    if (next.isDragging && !gesture.isDragging) element.setPointerCapture(event.pointerId);
    if (next.isDragging) onDrag(moveBetween(gesture.last, at));
    gesture = next;
  };
  const keepFromScrolling = (event: TouchEvent) => {
    if (gesture?.isOurs) event.preventDefault();
  };

  element.addEventListener('pointerdown', hold, { signal });
  element.addEventListener('pointermove', move, { signal });
  element.addEventListener('pointerup', letGo, { signal });
  // The browser takes a finger back when it scrolls the page.
  element.addEventListener('pointercancel', letGo, { signal });
  // Why: with `touch-action: pan-y` alone, an iPhone still scrolls with a finger that starts sideways, then goes up or down.
  element.addEventListener('touchmove', keepFromScrolling, { signal, passive: false });
  return () => listening.abort();
}

function isKept({ target }: PointerEvent): boolean {
  return target instanceof Element && target.closest('[data-keeps-pointer]') !== null;
}

function gestureFrom(event: PointerEvent): Gesture {
  const start = placeOf(event);
  // Anything laid over the scene may be waiting for a tap.
  const slack = event.target instanceof HTMLCanvasElement ? 0 : FURTHEST_MOVE_OF_A_TAP;
  return { start, last: start, slack, isOurs: event.pointerType === 'mouse', isDragging: false };
}

function gestureAfter(gesture: Gesture, at: Drag): Gesture | 'scrolls' {
  const { x, y } = moveBetween(gesture.start, at);
  const distance = Math.hypot(x, y);
  if (!gesture.isOurs && distance < ENOUGH_TO_TELL_WHERE_IT_GOES) return gesture;
  if (!gesture.isOurs && Math.abs(y) >= Math.abs(x)) return 'scrolls';

  const isDragging = gesture.isDragging || distance > gesture.slack;
  return { ...gesture, isOurs: true, isDragging, last: isDragging ? at : gesture.last };
}

function placeOf({ clientX, clientY }: PointerEvent): Drag {
  return { x: clientX, y: clientY };
}

function moveBetween(from: Drag, to: Drag): Drag {
  return { x: to.x - from.x, y: to.y - from.y };
}
