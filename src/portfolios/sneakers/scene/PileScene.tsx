'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EMAIL_ADDRESS } from '@/content/facts';
import { followDrag } from '@/scene/followDrag';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import { labelOf, labelOfEmptyBox } from '../label';
import type { PileWords } from '../pileWords';
import type { Tour } from '../tour';
import type { DrawnBox } from './box';
import { createMotion } from './motion';
import { createEmptyBox, createPileObjects, type PileObjects } from './pileObjects';
import { showEmptyBox, showPile } from './showPile';
import { printSticker } from './sticker';
import { type Typefaces, useTypefaces } from './useTypefaces';

const SCENE_OPTIONS = {
  camera: { fov: 32, near: 0.1, far: 90 },
  scene: { environmentIntensity: 0.5 },
  // Why: the softer ones of PCF turn the whole floor black in the Safari of an iPhone (ADR 0011).
  shadows: 'variance' as const,
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// Narrower than this, the screen is a phone held upright. The style sheet says the same.
const UPRIGHT = 0.85;
// Wider than this, a finger across the screen turns the pile as much as it would across this many pixels.
const WIDEST_TURN = 700;

interface PileSceneProps {
  tour: Tour;
  pile: PileWords;
  onFailure: (reason: unknown) => void;
}

export default function PileScene({ onFailure, ...visit }: PileSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Studio />
      <Pile {...visit} />
    </SceneCanvas>
  );
}

/** Soft light from every side, for the cardboard and the steel. */
function createStudioRoom() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}

function Studio() {
  const reflections = useReflections(createStudioRoom);
  return reflections && <primitive object={reflections} attach="environment" />;
}

type Visit = Omit<PileSceneProps, 'onFailure'>;

/** Waits for the fonts: a box is printed once, with them. */
function Pile(visit: Visit) {
  const typefaces = useTypefaces();
  return typefaces && <PrintedPile {...visit} typefaces={typefaces} />;
}

function PrintedPile({ tour, pile, typefaces }: Visit & { typefaces: Typefaces }) {
  const objects = useMemo(() => createPileObjects(typefaces), [typefaces]);
  useEffect(() => () => objects.dispose(), [objects]);
  const emptyBox = useEmptyBox({ objects, typefaces, title: pile.emptyBox.title });
  useLabels({ objects, emptyBox, pile, typefaces });
  usePileMotion({ tour, objects, emptyBox });
  useSceneArrival();

  return (
    <>
      <primitive object={objects.world} />
      <primitive object={emptyBox.root} />
    </>
  );
}

/** Made again in another language, since its logo is a word. */
function useEmptyBox({ objects, typefaces, title }: { objects: PileObjects; typefaces: Typefaces; title: string }) {
  const emptyBox = useMemo(
    () => createEmptyBox({ parts: objects.parts, typefaces, title, address: EMAIL_ADDRESS }),
    [objects, typefaces, title],
  );
  useEffect(() => () => emptyBox.dispose(), [emptyBox]);
  return emptyBox;
}

interface Labelled {
  objects: PileObjects;
  emptyBox: DrawnBox;
  pile: PileWords;
  typefaces: Typefaces;
}

/** Prints the label of each box, and again in the other language. */
function useLabels({ objects, emptyBox, pile, typefaces }: Labelled) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    objects.boxes.forEach((box, index) => {
      const words = pile.boxes[index];
      if (words) box.label(printSticker(labelOf(words, pile), typefaces.label));
    });
    emptyBox.label(printSticker(labelOfEmptyBox(pile), typefaces.label));
    invalidate();
  }, [objects, emptyBox, pile, typefaces, invalidate]);
}

/** Moves everything at each image while something moves, and stops drawing once all of it rests. */
function usePileMotion({ tour, objects, emptyBox }: { tour: Tour; objects: PileObjects; emptyBox: DrawnBox }) {
  const [motion] = useState(() => createMotion({ place: tour.place(), prefersLessMotion: tour.prefersLessMotion() }));
  const azimuthRef = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useTurningHand(motion);

  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);

  useFrame(({ camera, size, gl }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const step = Math.min(elapsed, LONGEST_FRAME);
    const prefersLessMotion = tour.prefersLessMotion();
    motion.advance(step, { place: tour.place(), prefersLessMotion, azimuth: azimuthRef.current });
    gl.getDrawingBufferSize(objects.studio.screen);
    const screen = size.width / size.height < UPRIGHT ? 'upright' : 'lying';
    const shown = showPile(objects, camera, { motion: motion.get(), screen, size, elapsed: step });
    azimuthRef.current = shown.azimuth;
    showEmptyBox(emptyBox, { place: motion.get().place, prefersLessMotion });
    if (motion.isMoving() || shown.isChanging) invalidate();
  });
}

/** A finger or the mouse across the screen turns the pile, which twists before it follows. */
function useTurningHand(motion: ReturnType<typeof createMotion>) {
  const canvas = useThree((state) => state.gl.domElement);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(
    () =>
      followDrag(canvas, {
        canDrag: () => true,
        onHold: () => {
          motion.hold();
          invalidate();
        },
        onDrag: ({ x }) => {
          motion.turn(x / Math.min(width, WIDEST_TURN));
          invalidate();
        },
        onLetGo: () => {
          motion.letGo();
          invalidate();
        },
      }),
    [canvas, width, motion, invalidate],
  );
}
