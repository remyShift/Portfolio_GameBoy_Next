'use client';

import { type RefObject, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { type Camera, type Mesh, type Object3D, Raycaster, Vector2, type Vector3 } from 'three';
import { followDrag, FURTHEST_MOVE_OF_A_TAP } from '@/scene/followDrag';
import { PILE } from '../pile';
import type { Tour } from '../tour';
import { type createMotion, WIDEST_TURN } from './motion';
import type { PileObjects } from './pileObjects';

type Motion = ReturnType<typeof createMotion>;

interface Pointing {
  tour: Tour;
  motion: Motion;
  objects: PileObjects;
  /** Over the scene while a box is out: what it does not cover is the scene. */
  sheetRef: RefObject<HTMLDialogElement | null>;
}

/** The mouse shows which box it would open, and a tap opens it. At the gauge, a tap on the scale takes the cursor there.
 * While a box is out, the finger turns its object, and a tap beside it puts it back. */
export function usePointing(pointing: Pointing) {
  usePointingAtThePile(pointing);
  useHandOnTheOpenBox(pointing);
}

function usePointingAtThePile({ tour, motion, objects }: Pointing) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const seen = { canvas, camera };
    const boxAt = (event: MouseEvent) => boxUnder(event, { ...seen, hits: objects.boxes.map(({ hit }) => hit) });
    const scaleAt = (event: MouseEvent) =>
      tour.isMeasuring() ? pointOn(objects.gauge.plate, { event, ...seen }) : null;
    const tap = followTaps(canvas, signal);
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || tour.opening().phase !== 'shut') return;
        const hovered = boxAt(event);
        canvas.style.cursor = hovered === null && scaleAt(event) === null ? '' : 'pointer';
        if (hovered === motion.get().hovered) return;
        motion.hover(hovered);
        invalidate();
      },
      { signal },
    );
    canvas.addEventListener(
      'click',
      (event) => {
        if (!tap.isTap(event)) return;
        const [pressed, measured] = [boxAt(event), scaleAt(event)];
        if (measured && pressed === null) tour.gauge.touch(objects.gauge.monthAt(measured));
        if (pressed === null) return;
        motion.hover(null);
        canvas.style.cursor = '';
        tour.openBox(PILE[pressed]!);
      },
      { signal },
    );
    return () => listening.abort();
  }, [canvas, camera, objects, tour, motion, invalidate]);
}

function useHandOnTheOpenBox({ tour, motion, objects, sheetRef }: Pointing) {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const listening = new AbortController();
    const { signal } = listening;
    const tap = followTaps(sheet, signal);
    const stopTurning = followDrag(sheet, {
      canDrag: () => true,
      onHold: motion.hold,
      onDrag: ({ x }) => {
        motion.turnObject(x / Math.min(width, WIDEST_TURN));
        invalidate();
      },
      onLetGo: motion.letGo,
    });
    sheet.addEventListener(
      'click',
      (event) => {
        const opening = tour.opening();
        if (event.target !== sheet || !tap.isTap(event) || opening.phase !== 'open') return;
        const out = objects.boxes[PILE.indexOf(opening.box)];
        // Why all of it: the object rises above the box, and the lid stands behind it.
        if (out && !isPointedAt(out.root, { event, canvas, camera })) tour.closeBox();
      },
      { signal },
    );
    return () => {
      listening.abort();
      stopTurning();
    };
  }, [sheetRef, canvas, camera, width, objects, tour, motion, invalidate]);
}

/** Tells a tap from the end of a drag, which the browser also calls a click. */
function followTaps(element: HTMLElement, signal: AbortSignal) {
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

interface Seen {
  canvas: HTMLCanvasElement;
  camera: Camera;
}

/** Casts a ray from the camera through the pointer. */
function aimAt({ clientX, clientY }: MouseEvent, { canvas, camera }: Seen) {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  pointer.set(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2);
  raycaster.setFromCamera(pointer, camera);
}

/** The box under the pointer, by its place in the pile, or null. */
function boxUnder(event: MouseEvent, { hits, ...seen }: Seen & { hits: Mesh[] }): number | null {
  aimAt(event, seen);
  const [first] = raycaster.intersectObjects(hits, false);
  if (!first) return null;
  const found = hits.findIndex((hit) => hit === first.object);
  return found < 0 ? null : found;
}

/** Where the pointer is on what is drawn there, or null. */
function pointOn(drawn: Object3D, { event, ...seen }: Seen & { event: MouseEvent }): Vector3 | null {
  aimAt(event, seen);
  return raycaster.intersectObject(drawn, false)[0]?.point ?? null;
}

/** Whether the pointer is on any part of what is drawn there. */
function isPointedAt(drawn: Object3D, { event, ...seen }: Seen & { event: MouseEvent }): boolean {
  aimAt(event, seen);
  return raycaster.intersectObject(drawn, true).length > 0;
}
