'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, type Object3D, SRGBColorSpace } from 'three';
import { approach } from '@/scene/approach';
import { followBeat } from '@/scene/followBeat';
import { fontReady } from '@/scene/fontReady';
import { useObservable } from '@/scene/useObservable';
import type { Visitor } from '../consoleMotion';
import type { GameBoy } from '../gameBoy';
import { hasReached } from '../mountain/climber';
import { materialOf } from './nodes';
import type { ProjectPictures } from './cartridges/useProjectPictures';
import { pointOf, viewTopFor } from './picture/geography';
import { createMountainPicture, type MountainFrame } from './picture/mountainPicture';

// Slow on purpose: each beat draws the whole scene again.
const MILLISECONDS_PER_BEAT = 300;
// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
const DIODES = {
  Led_Green: { glow: '#3fff80', unlit: '#0b3a1c' },
  Led_Red: { glow: '#ff1408', unlit: '#7a1d1d' },
};
const DIODE_GLOW = 1.4;

interface Surroundings {
  visitorRef: RefObject<Visitor>;
  pictures: ProjectPictures;
}

/** Shows the mountain on the screen of the model, or the project of the cartridge, and draws again only what changes. */
export function useMountainScreen(model: Object3D, gameBoy: GameBoy, { visitorRef, pictures }: Surroundings) {
  const { mountain } = gameBoy;
  const [picture] = useState(createScreenPicture);
  const drawnRef = useRef<MountainFrame | null>(null);
  const viewTopRef = useRef(topOfView(gameBoy));
  const beatRef = useBeat(gameBoy);
  const invalidate = useThree((state) => state.invalidate);

  useScreenOf(model, picture.texture);
  useLight(model, gameBoy);
  useEffect(() => mountain.screen.subscribe(invalidate), [mountain, invalidate]);
  useEffect(() => gameBoy.cartridges.screen.subscribe(invalidate), [gameBoy, invalidate]);
  useEffect(() => gameBoy.copy.subscribe(invalidate), [gameBoy, invalidate]);

  useEffect(() => {
    void fontReady({ families: picture.fontFamily, weight: 400 }).then(() => {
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

    const viewTop = Math.round(viewTopRef.current);
    const frame = frameOf(gameBoy, { viewTop, beat: beatRef.current, pictures });
    if (!drawnRef.current || !isSameFrame(drawnRef.current, frame)) {
      picture.draw(frame);
      drawnRef.current = frame;
    }
    const isArrived = hasReached(frame.climber, frame.screen.place) && frame.viewTop === Math.round(goal);
    if (!isArrived) invalidate();
  });
}

/** Counts up while the visitor can see the screen, to move the flags, the clouds and the water. */
function useBeat({ isScreenInSight, screen }: GameBoy): RefObject<number> {
  const beatRef = useRef(0);
  const isInSight = useObservable(isScreenInSight);
  const { isLit } = useObservable(screen);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!isInSight || !isLit) return;
    invalidate();
    return followBeat(() => {
      beatRef.current += 1;
      invalidate();
    }, MILLISECONDS_PER_BEAT);
  }, [isInSight, isLit, invalidate]);

  return beatRef;
}

interface Surface extends Pick<MountainFrame, 'viewTop' | 'beat'> {
  pictures: ProjectPictures;
}

function frameOf({ copy, mountain, cartridges, screen }: GameBoy, { viewTop, beat, pictures }: Surface): MountainFrame {
  const project = cartridges.screen.get();
  return {
    copy: copy.get(),
    screen: mountain.screen.get(),
    climber: mountain.climber.get(),
    tint: screen.get().tint,
    project,
    projectPicture: project ? pictures[project.project] : undefined,
    viewTop,
    // Why: nothing moves on the screen of a project, which is drawn once.
    beat: project ? 0 : beat,
  };
}

function createScreenPicture() {
  // The name that next/font gives to the font of the page.
  const fontFamily = getComputedStyle(document.documentElement).getPropertyValue('--font-press-start');
  const { canvas, draw } = createMountainPicture(fontFamily);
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
    one.copy === other.copy &&
    one.screen === other.screen &&
    one.climber === other.climber &&
    one.project === other.project &&
    one.projectPicture === other.projectPicture &&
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
    materialOf(model, 'Screen').emissive.set(isLit ? 'white' : 'black');
    lightDiode(model, 'Led_Green', isLit ? DIODE_GLOW : 0);
    lightDiode(model, 'Led_Red', isLit ? 0 : DIODE_GLOW);
    materialOf(model, 'Button_Light').emissiveIntensity = isLit ? 1 : 0;
    invalidate();
  }, [model, isLit, tint, invalidate]);
}

function lightDiode(model: Object3D, name: keyof typeof DIODES, glow: number) {
  const diode = materialOf(model, name);
  // Why: the green one is pale in the model, and would look lit without its glow.
  diode.color.set(DIODES[name].unlit);
  diode.emissive.set(DIODES[name].glow);
  diode.emissiveIntensity = glow;
}
