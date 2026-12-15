/** A move of the pointer, in pixels. */
export interface Drag {
  x: number;
  y: number;
  pointerType: string;
}

interface DragListeners {
  onHold: () => void;
  onDrag: (drag: Drag) => void;
  onLetGo: () => void;
}

/** Follows the pointer from the moment it presses the element until it lets go. Returns what stops listening. */
export function followDrag(element: HTMLElement, { onHold, onDrag, onLetGo }: DragListeners): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  let last: { x: number; y: number } | null = null;

  const hold = ({ isPrimary, button, pointerId, clientX, clientY }: PointerEvent) => {
    if (!isPrimary || button !== 0) return;
    element.setPointerCapture(pointerId);
    last = { x: clientX, y: clientY };
    onHold();
  };
  const drag = ({ isPrimary, clientX, clientY, pointerType }: PointerEvent) => {
    if (!isPrimary || !last) return;
    onDrag({ x: clientX - last.x, y: clientY - last.y, pointerType });
    last = { x: clientX, y: clientY };
  };
  const letGo = ({ isPrimary }: PointerEvent) => {
    if (!isPrimary || !last) return;
    last = null;
    onLetGo();
  };

  element.addEventListener('pointerdown', hold, { signal });
  element.addEventListener('pointermove', drag, { signal });
  element.addEventListener('pointerup', letGo, { signal });
  // The browser takes a finger back when it scrolls the page.
  element.addEventListener('pointercancel', letGo, { signal });
  return () => listening.abort();
}
