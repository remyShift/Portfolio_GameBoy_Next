'use client';

import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EMAIL_ADDRESS } from '@/content/facts';
import { followDrag } from '@/scene/followDrag';
import type { Observed } from '@/scene/observable';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import { isPileAtRest } from '../fall';
import { monthOf } from '../gaugeCursor';
import { labelOf, labelOfEmptyBox } from '../label';
import { type Opening, stagesOf } from '../opening';
import { PILE } from '../pile';
import type { PileWords } from '../pileWords';
import type { Tour } from '../tour';
import type { DrawnBox } from './box';
import { createMotion, WIDEST_TURN } from './motion';
import { createEmptyBox, createPileObjects, type PileObjects } from './pileObjects';
import { COVERED_AT_FIRST, type Covered } from '../controls/useCovering';
import type { Screen } from './shots';
import { type Out, showEmptyBox, showPile } from './showPile';
import { printSticker } from './sticker';
import { usePointing } from './usePointing';
import { useVolvic } from './useVolvic';
import { type Typefaces, useTypefaces } from './useTypefaces';

const SCENE_OPTIONS = {
  camera: { fov: 32, near: 0.1, far: 90 },
  scene: { environmentIntensity: 0.5 },
  // Why: the softer ones of PCF turn the whole floor black in the Safari of an iPhone (ADR 0011).
  shadows: 'variance' as const,
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// Seconds: when every object shows itself best, a card of Kasten leafed through, drops around the serum.
const STILL_MOMENT = 1.2;
// Narrower than this, the screen is a phone held upright. The style sheet says the same.
const UPRIGHT = 0.85;

interface PileSceneProps {
  tour: Tour;
  pile: PileWords;
  /** The story of the box that is out, over the scene. */
  sheetRef: RefObject<HTMLDialogElement | null>;
  /** The parts of the screen that the cards cover, at the bottom of a phone. */
  covered: Observed<Covered>;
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

function PrintedPile({ tour, pile, sheetRef, covered, typefaces }: Visit & { typefaces: Typefaces }) {
  const invalidate = useThree((state) => state.invalidate);
  const objects = useMemo(() => createPileObjects(typefaces, { onPicture: invalidate }), [typefaces, invalidate]);
  useEffect(() => () => objects.dispose(), [objects]);
  const emptyBox = useEmptyBox({ objects, typefaces, title: pile.emptyBox.title });
  useVolvic(emptyBox);
  useLabels({ objects, emptyBox, pile, typefaces });
  const motion = usePileMotion({ tour, objects, emptyBox, covered });
  usePointing({ tour, motion, objects, sheetRef });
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

interface Moving {
  tour: Tour;
  objects: PileObjects;
  emptyBox: DrawnBox;
  covered: Observed<Covered>;
}

/** Moves everything at each image while something moves, and stops drawing once all of it rests. */
function usePileMotion({ tour, objects, emptyBox, covered: cards }: Moving) {
  const [motion] = useState(() => createMotion(visitOf(tour, COVERED_AT_FIRST)));
  const azimuthRef = useRef(0);
  const timeRef = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useTurningHand(tour, motion);
  useBoxOut(tour, motion);

  useEffect(() => tour.arrive(), [tour]);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);
  useEffect(() => cards.subscribe(invalidate), [cards, invalidate]);

  useFrame(({ camera, size, gl }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const step = Math.min(elapsed, LONGEST_FRAME);
    timeRef.current += step;
    const prefersLessMotion = tour.prefersLessMotion();
    tour.advance(step);
    motion.advance(step, { ...visitOf(tour, cards.get()), azimuth: azimuthRef.current });
    gl.getDrawingBufferSize(objects.studio.screen);
    const screen: Screen = size.width / size.height < UPRIGHT ? 'upright' : 'lying';
    const covered = { ...cards.get(), ...motion.get().framed };
    const out = outOf(tour.opening(), covered.story);
    // Why: for who prefers less motion, the object of an open box stands still, as it would at that moment.
    const time = prefersLessMotion ? STILL_MOMENT : timeRef.current;
    const moment = { motion: motion.get(), pile: tour.pile(), out, screen, covered, size, elapsed: step, time };
    const shown = showPile(objects, camera, moment);
    azimuthRef.current = shown.azimuth;
    showEmptyBox(emptyBox, { place: motion.get().place, prefersLessMotion });
    // Why: an open box keeps drawing, since its object moves (ADR 0011). Once put back, nothing does.
    const isObjectMoving = out !== null && (!prefersLessMotion || tour.opening().phase !== 'open');
    if (motion.isMoving() || shown.isChanging || isObjectMoving || !isPileAtRest(tour.pile())) invalidate();
  });

  return motion;
}

function visitOf(tour: Tour, covered: Covered) {
  return {
    place: tour.place(),
    month: monthOf(tour.gauge.step.get()),
    framed: { gauge: covered.gauge, emptyBox: covered.emptyBox },
    prefersLessMotion: tour.prefersLessMotion(),
  };
}

function outOf(opening: Opening, covered: number): Out | null {
  if (opening.phase === 'shut') return null;
  const { box, phase } = opening;
  return { index: PILE.indexOf(box), stages: stagesOf(opening), isPutBack: phase === 'closing', covered };
}

/** A box that comes out shows its object from the front, and the mouse no longer points at the pile. */
function useBoxOut(tour: Tour, motion: Motion) {
  useEffect(
    () =>
      tour.boxOut.subscribe(() => {
        const out = tour.boxOut.get();
        if (!out || out.isReadable || out.isPutBack) return;
        motion.straightenObject();
        motion.hover(null);
      }),
    [tour, motion],
  );
}

type Motion = ReturnType<typeof createMotion>;

/**
 * A finger or the mouse across the screen turns the pile, which twists before it follows. At the gauge, it goes from step
 * to step.
 */
function useTurningHand(tour: Tour, motion: Motion) {
  const canvas = useThree((state) => state.gl.domElement);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(
    () =>
      followDrag(canvas, {
        // Why: while a box is out, its sheet covers the scene, and the finger turns its object there.
        canDrag: () => tour.opening().phase === 'shut',
        onHold: () => {
          if (tour.isMeasuring()) tour.gauge.hold();
          else motion.hold();
          invalidate();
        },
        onDrag: ({ x }) => {
          if (tour.isMeasuring()) tour.gauge.slide(x);
          else motion.turn(x / Math.min(width, WIDEST_TURN));
          invalidate();
        },
        onLetGo: () => {
          motion.letGo();
          invalidate();
        },
      }),
    [canvas, width, tour, motion, invalidate],
  );
}
