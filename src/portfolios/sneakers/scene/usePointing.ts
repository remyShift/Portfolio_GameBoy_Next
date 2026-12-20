'use client';

import { type RefObject, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { type Camera, type Mesh, Raycaster, Vector2 } from 'three';
import { followDrag, FURTHEST_MOVE_OF_A_TAP } from '@/scene/followDrag';
import { PILE } from '../pile';
import type { Tour } from '../tour';
import type { createMotion } from './motion';
import type { PileObjects } from './pileObjects';

type Motion = ReturnType<typeof createMotion>;

interface Pointing {
  tour: Tour;
  motion: Motion;
  objects: PileObjects;
  /** Over the scene while a box is out: what it does not cover is the scene. */
  sheetRef: RefObject<HTMLDialogElement | null>;
}

// Wider than this, a finger across the screen turns as much as it would across this many pixels.
const WIDEST_TURN = 700;

/** The mouse shows which box it would open, and a tap opens it. While a box is out, the finger turns its object, and a
 * tap beside it puts it back. */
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
    const boxAt = (event: MouseEvent) => boxUnder(event, { canvas, camera, hits: objects.boxes.map(({ hit }) => hit) });
    const tap = followTaps(canvas, signal);
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || tour.opening().phase !== 'shut') return;
        const hovered = boxAt(event);
        canvas.style.cursor = hovered === null ? '' : 'pointer';
        if (hovered === motion.get().hovered) return;
        motion.hover(hovered);
        invalidate();
      },
      { signal },
    );
    canvas.addEventListener(
      'click',
      (event) => {
        const pressed = tap.isTap(event) ? boxAt(event) : null;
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
        if (out && boxUnder(event, { canvas, camera, hits: [out.hit] }) === null) tour.closeBox();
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

/** The box under the pointer, by its place in the pile, or null. */
function boxUnder(
  { clientX, clientY }: MouseEvent,
  { canvas, camera, hits }: { canvas: HTMLCanvasElement; camera: Camera; hits: Mesh[] },
): number | null {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  pointer.set(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2);
  raycaster.setFromCamera(pointer, camera);
  const [first] = raycaster.intersectObjects(hits, false);
  if (!first) return null;
  const found = hits.findIndex((hit) => hit === first.object);
  return found < 0 ? null : found;
}
