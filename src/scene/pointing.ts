import { type Camera, type Object3D, Raycaster, Vector2, type Vector3 } from 'three';
import { FURTHEST_MOVE_OF_A_TAP } from './followDrag';

/** Tells a tap from the end of a drag, which the browser also calls a click. */
export function followTaps(element: HTMLElement, signal: AbortSignal) {
  let start = { x: 0, y: 0 };
  element.addEventListener(
    'pointerdown',
    ({ clientX, clientY }) => {
      start = { x: clientX, y: clientY };
    },
    { signal },
  );
  return {
    isTap: ({ clientX, clientY }: MouseEvent) =>
      Math.hypot(clientX - start.x, clientY - start.y) <= FURTHEST_MOVE_OF_A_TAP,
  };
}

const pointer = new Vector2();
const raycaster = new Raycaster();

/** What the visitor sees, and through what. */
export interface Seen {
  canvas: HTMLCanvasElement;
  camera: Camera;
}

/** Casts a ray from the camera through the pointer. */
function aimAt({ clientX, clientY }: MouseEvent, { canvas, camera }: Seen) {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  pointer.set(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2);
  raycaster.setFromCamera(pointer, camera);
}

/** Which of these the pointer is on, by its place among them, or null. */
export function hitUnder(event: MouseEvent, seen: Seen & { hits: Object3D[] }): number | null {
  return touchUnder(event, seen)?.index ?? null;
}

/** The same, with where the pointer is on it: from its left and from its bottom, from 0 to 1. */
export function touchUnder(
  event: MouseEvent,
  { hits, ...seen }: Seen & { hits: Object3D[] },
): { index: number; at: Vector2 } | null {
  aimAt(event, seen);
  const [first] = raycaster.intersectObjects(hits, false);
  const index = hits.findIndex((hit) => hit === first?.object);
  return first?.uv && index >= 0 ? { index, at: first.uv } : null;
}

/** Where the pointer is on what is drawn there, or null. */
export function pointOn(drawn: Object3D, { event, ...seen }: Seen & { event: MouseEvent }): Vector3 | null {
  aimAt(event, seen);
  return raycaster.intersectObject(drawn, false)[0]?.point ?? null;
}

/** Whether the pointer is on any part of what is drawn there. */
export function isPointedAt(drawn: Object3D, { event, ...seen }: Seen & { event: MouseEvent }): boolean {
  aimAt(event, seen);
  return raycaster.intersectObject(drawn, true).length > 0;
}
