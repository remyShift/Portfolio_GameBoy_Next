'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, type Object3D, SRGBColorSpace } from 'three';
import { approach } from '@/scene/approach';
import { followBeat } from '@/scene/followBeat';
import { useObservable } from '@/scene/useObservable';
import type { Visitor } from '../consoleMotion';
import type { GameBoy } from '../gameBoy';
import { hasReached } from '../mountain/climber';
import { materialOf } from './nodes';
import { pointOf, viewTopFor } from './picture/geography';
import { createMountainPicture, type MountainFrame } from './picture/mountainPicture';
import { LETTER } from './picture/pixels';

// Slow on purpose: each beat draws the whole scene again.
const MILLISECONDS_PER_BEAT = 300;
// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// What is left of the picture once the light is off.
const UNLIT = '#616161';

/** Shows the mountain on the screen of the model, and draws it again only when it changes. */
export function useMountainScreen(model: Object3D, gameBoy: GameBoy, visitorRef: RefObject<Visitor>) {
  const { mountain } = gameBoy;
  const [picture] = useState(() => createScreenPicture(gameBoy));
  const drawnRef = useRef<MountainFrame | null>(null);
  const viewTopRef = useRef(topOfView(gameBoy));
  const beatRef = useBeat(gameBoy);
  const invalidate = useThree((state) => state.invalidate);

  useScreenOf(model, picture.texture);
  useLight(model, gameBoy);
  useEffect(() => mountain.screen.subscribe(invalidate), [mountain, invalidate]);

  useEffect(() => {
    void document.fonts.load(`${LETTER}px ${picture.fontFamily}`).then(() => {
      drawnRef.current = null;
      invalidate();
    });
  }, [picture, invalidate]);

  useFrame((_, elapsed) => {
    if (!gameBoy.isScreenInSight.get()) return;
    const delay = visitorRef.current.prefersLessMotion ? Infinity : Math.min(elapsed, LONGEST_FRAME);
    mountain.advance(delay);
    const goal = topOfView(gameBoy);
    viewTopRef.current = approach(viewTopRef.current, goal, delay);

    const frame = frameOf(gameBoy, Math.round(viewTopRef.current), beatRef.current);
    if (!drawnRef.current || !isSameFrame(drawnRef.current, frame)) {
      picture.draw(frame);
      drawnRef.current = frame;
    }
    const isArrived = hasReached(frame.climber, frame.screen.place) && frame.viewTop === Math.round(goal);
    if (!isArrived) invalidate();
  });
}

/** Counts up while the visitor can see the screen, to move the flags, the clouds and the water. */
function useBeat({ isScreenInSight }: GameBoy): RefObject<number> {
  const beatRef = useRef(0);
  const isInSight = useObservable(isScreenInSight);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!isInSight) return;
    invalidate();
    return followBeat(() => {
      beatRef.current += 1;
      invalidate();
    }, MILLISECONDS_PER_BEAT);
  }, [isInSight, invalidate]);

  return beatRef;
}

function frameOf({ mountain, screen }: GameBoy, viewTop: number, beat: number): MountainFrame {
  return {
    screen: mountain.screen.get(),
    climber: mountain.climber.get(),
    tint: screen.get().tint,
    viewTop,
    beat,
  };
}

function createScreenPicture({ copy }: GameBoy) {
  // The name that next/font gives to the font of the page.
  const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-press-start');
  const { canvas, draw } = createMountainPicture(copy, fontFamily);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // As for any picture set by hand on a glTF model.
  texture.flipY = false;

  return {
    fontFamily,
    texture,
    draw: (frame: MountainFrame) => {
      draw(frame);
      texture.needsUpdate = true;
    },
  };
}

function topOfView({ mountain }: GameBoy): number {
  const { view } = mountain.screen.get();
  return viewTopFor(pointOf(mountain.climber.get()), view.kind === 'reading' ? 'reading' : 'trail');
}

function isSameFrame(one: MountainFrame, other: MountainFrame): boolean {
  return (
    one.screen === other.screen &&
    one.climber === other.climber &&
    one.tint === other.tint &&
    one.viewTop === other.viewTop &&
    one.beat === other.beat
  );
}

function useScreenOf(model: Object3D, texture: CanvasTexture) {
  useEffect(() => {
    const material = materialOf(model, 'Screen');
    material.emissiveMap = texture;
    material.needsUpdate = true;
    return () => texture.dispose();
  }, [model, texture]);
}

function useLight(model: Object3D, { screen }: GameBoy) {
  const { isLit, tint } = useObservable(screen);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    materialOf(model, 'Screen').emissive.set(isLit ? 'white' : UNLIT);
    materialOf(model, 'Button_Light').emissiveIntensity = isLit ? 1 : 0;
    invalidate();
  }, [model, isLit, tint, invalidate]);
}
