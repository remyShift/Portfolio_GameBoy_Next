'use client';

import { type RefObject, useCallback, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Object3D, Vector2 } from 'three';
import { followDrag } from '@/scene/followDrag';
import { followTaps, hitUnder, isPointedAt, touchUnder } from '@/scene/pointing';
import type { Tour } from '../tour';
import type { ShopFridge } from './shop/fridge';
import type { Turning } from './shop/turning';

interface Pointing {
  tour: Tour;
  /** Of the shop, in the street. */
  doors: Object3D;
  fridges: ShopFridge[];
  turning: Turning;
  /** Over the scene while a door is open: what it does not cover is the scene. */
  sheetRef: RefObject<HTMLDialogElement | null>;
}

/** A tap on the doors of the shop opens them. A hand on a glass wipes it, and a tap opens the door. While a door is open, the hand turns the product, and a tap
 * beside it puts it back. */
export function usePointing(pointing: Pointing) {
  useHandOnTheGlass(pointing);
  useTapOnTheDoors(pointing);
  useTapOnTheGlass(pointing);
  useCursor(pointing);
  useHandOnTheProduct(pointing);
}

/** The mouse wipes as it goes by. A finger has to start sideways: up or down, it scrolls the page. */
function useHandOnTheGlass({ tour, fridges }: Pointing) {
  const { canvas, camera } = useSeen();

  useEffect(() => {
    const listening = new AbortController();
    const hits = fridges.map(({ glass }) => glass);
    let isFingerWiping = false;
    let last: { index: number; at: Vector2 } | null = null;
    const stopDragging = followDrag(canvas, {
      canDrag: () => tour.opening().phase === 'shut',
      onHold: () => undefined,
      onDrag: () => {
        isFingerWiping = true;
      },
      onLetGo: () => {
        isFingerWiping = false;
        last = null;
      },
    });
    const wipe = (event: PointerEvent) => {
      const isWiping = event.pointerType === 'mouse' || isFingerWiping;
      const touch = isWiping && tour.isInside.get() ? touchUnder(event, { canvas, camera, hits }) : null;
      const fridge = touch && fridges[touch.index];
      if (fridge) {
        const from = last?.index === touch.index ? last.at : touch.at;
        tour.wipe(fridge.project, fridge.fogged.wipe(from, touch.at));
      }
      last = touch;
    };
    canvas.addEventListener('pointermove', wipe, { signal: listening.signal });
    return () => {
      listening.abort();
      stopDragging();
    };
  }, [canvas, camera, tour, fridges]);
}

/** Goes in, from the street. */
function useTapOnTheDoors({ tour, doors }: Pointing) {
  const { canvas, camera } = useSeen();

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const tap = followTaps(canvas, signal);
    const press = (event: MouseEvent) => {
      if (tap.isTap(event) && isInTheStreet(tour) && isPointedAt(doors, { event, canvas, camera })) tour.enter();
    };
    canvas.addEventListener('click', press, { signal });
    return () => listening.abort();
  }, [canvas, camera, tour, doors]);
}

/** Not on the way in either, where the doors go by the camera. */
function isInTheStreet(tour: Tour): boolean {
  return tour.stop.get() === 'street';
}

/** Opens the fridge in view. Another one comes in view first. */
function useTapOnTheGlass({ tour, fridges }: Pointing) {
  const { canvas, camera } = useSeen();

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const hits = fridges.map(({ glass }) => glass);
    const tap = followTaps(canvas, signal);
    const press = (event: MouseEvent) => {
      if (!tap.isTap(event) || !tour.isInside.get()) return;
      const pressed = fridges[hitUnder(event, { canvas, camera, hits }) ?? -1];
      if (!pressed) return;
      if (pressed.project === tour.stop.get()) tour.openDoor(pressed.project);
      else tour.goTo(pressed.project);
    };
    canvas.addEventListener('click', press, { signal });
    return () => listening.abort();
  }, [canvas, camera, tour, fridges]);
}

/** The mouse becomes a hand over the doors and the glasses: nothing else says that a press opens them. */
function useCursor({ tour, doors, fridges }: Pointing) {
  const { canvas, camera } = useSeen();
  const mouseRef = useRef<PointerEvent | null>(null);
  const show = useCallback(() => {
    const hits = fridges.map(({ glass }) => glass);
    const isOnSomethingToPress = (event: PointerEvent) =>
      (tour.isInside.get() && hitUnder(event, { canvas, camera, hits }) !== null) ||
      (isInTheStreet(tour) && isPointedAt(doors, { event, canvas, camera }));
    canvas.classList.toggle('cursor-pointer', mouseRef.current !== null && isOnSomethingToPress(mouseRef.current));
  }, [canvas, camera, tour, doors, fridges]);
  // Why: the shop also goes by under a mouse that stays still.
  useFrame(show);

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const follow = (event: PointerEvent) => {
      mouseRef.current = event.type === 'pointermove' && event.pointerType === 'mouse' ? event : null;
      show();
    };
    canvas.addEventListener('pointermove', follow, { signal });
    canvas.addEventListener('pointerleave', follow, { signal });
    return () => {
      listening.abort();
      canvas.classList.remove('cursor-pointer');
    };
  }, [canvas, show]);
}

// In pixels. Wider than this, a finger across the screen turns as much as it would across this many.
const WIDEST_TURN = 700;

function useHandOnTheProduct({ tour, fridges, turning, sheetRef }: Pointing) {
  const { canvas, camera } = useSeen();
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
      onHold: turning.hold,
      onDrag: ({ x }) => {
        turning.turn(x / Math.min(width, WIDEST_TURN));
        invalidate();
      },
      onLetGo: turning.letGo,
    });
    const press = (event: MouseEvent) => {
      const opening = tour.opening();
      if (event.target !== sheet || !tap.isTap(event) || opening.phase !== 'open') return;
      const out = fridges.find(({ project }) => project === opening.project);
      if (out && !isPointedAt(out.product, { event, canvas, camera })) tour.closeDoor();
    };
    sheet.addEventListener('click', press, { signal });
    return () => {
      listening.abort();
      stopTurning();
    };
  }, [sheetRef, canvas, camera, width, tour, fridges, turning, invalidate]);
}

function useSeen() {
  const canvas = useThree((state) => state.gl.domElement);
  const camera = useThree((state) => state.camera);
  return { canvas, camera };
}
