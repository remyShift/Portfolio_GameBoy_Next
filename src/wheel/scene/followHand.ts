import { createHand, type Hand, type Place, type SeenWheel } from '../hand';

interface HandListeners {
  /** Where the wheel is when the hand comes down. */
  seenWheel: () => SeenWheel;
  /** The hand turns the wheel by this much, in turns. */
  onMove: (turns: number) => void;
  onLetGo: (hand: Hand, place: Place) => void;
  /** The browser takes the finger back: a gesture of the phone, or the screen that turns. */
  onTakenAway: (hand: Hand) => void;
}

/** Follows the finger or the mouse that comes down on this element. Returns what stops listening. */
export function followHand(element: HTMLElement, { seenWheel, onMove, ...listeners }: HandListeners): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  let hand: Hand | null = null;

  const hold = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    hand = createHand(placeIn(element, event), seenWheel());
    element.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (event.isPrimary && hand) onMove(hand.moveTo(placeIn(element, event)));
  };
  const letGo = (event: PointerEvent) => {
    if (!event.isPrimary || !hand) return;
    const lettingGo = hand;
    hand = null;
    if (event.type === 'pointercancel') listeners.onTakenAway(lettingGo);
    else listeners.onLetGo(lettingGo, placeIn(element, event));
  };

  element.addEventListener('pointerdown', hold, { signal });
  element.addEventListener('pointermove', move, { signal });
  element.addEventListener('pointerup', letGo, { signal });
  element.addEventListener('pointercancel', letGo, { signal });
  // Why: the wheel comes close to the edges of a phone, where Safari goes back a page with the finger that starts there.
  element.addEventListener('touchstart', (event) => event.preventDefault(), { signal, passive: false });
  return () => listening.abort();
}

function placeIn(element: HTMLElement, { clientX, clientY }: PointerEvent): Place {
  const { left, top } = element.getBoundingClientRect();
  return { x: clientX - left, y: clientY - top };
}
