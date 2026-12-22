'use client';

import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { approach } from '@/scene/approach';
import { followBeat } from '@/scene/followBeat';
import { freeObject } from '@/scene/freeObject';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import { posterOf } from '../poster';
import type { ShopWords } from '../shopWords';
import { playFootstep } from '../sound/footstep';
import { createStride } from '../stride';
import type { Tour } from '../tour';
import type { Lettering } from './lettering';
import { SHOP_DEPTH } from './shop/plan';
import type { ShopFridge } from './shop/fridge';
import { createShop, GREETING_FRIDGE } from './shop/shop';
import { createTurning, type Turning } from './shop/turning';
import { placeCamera } from './shots';
import { createStreet } from './street/street';
import { useLettering } from './useLettering';
import { usePointing } from './usePointing';
import { useVolvic } from './useVolvic';

const NIGHT = '#07080b';
const INSIDE = '#e6e8e5';
const SCENE_OPTIONS = {
  camera: { fov: 40, near: 0.1, far: 60 },
  scene: { environmentIntensity: 0.45 },
};
// Why: the first image after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;

interface ShopSceneProps {
  tour: Tour;
  /** What the poster on its doors says. */
  title: string;
  /** What the shop writes in the language of the page. */
  words: ShopWords;
  /** Over the scene while a door is open. */
  sheetRef: RefObject<HTMLDialogElement | null>;
  onFailure: (reason: unknown) => void;
}

export default function ShopScene({ onFailure, ...visit }: ShopSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Reflections />
      <LetteredShop {...visit} />
    </SceneCanvas>
  );
}

function createRoomLight() {
  const scene = new RoomEnvironment();
  return { scene, dispose: () => scene.dispose() };
}

function Reflections() {
  const reflections = useReflections(createRoomLight);
  return reflections && <primitive object={reflections} attach="environment" />;
}

type Visit = Omit<ShopSceneProps, 'onFailure'>;

/** Waits for the fonts: a sign is painted once, with them. */
function LetteredShop(visit: Visit) {
  const lettering = useLettering();
  return lettering && <BuiltShop {...visit} lettering={lettering} />;
}

function BuiltShop({ tour, title, words, sheetRef, lettering }: Visit & { lettering: Lettering }) {
  const objects = useMemo(() => createObjects(lettering), [lettering]);
  const [turning] = useState(createTurning);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => () => objects.dispose(), [objects]);
  useEffect(() => {
    objects.shop.greet(words.controls.greeting);
    tour.fogAgain(GREETING_FRIDGE);
    objects.shop.till.say(words.till);
    objects.street.say(posterOf(title));
    invalidate();
  }, [tour, objects, title, words, invalidate]);
  useVolvic(objects.shop.till.bed);
  useWalk(tour, objects, turning);
  useFogReturn(tour, objects.shop.fridges);
  usePointing({ tour, doors: objects.street.doors, fridges: objects.shop.fridges, turning, sheetRef });
  useSceneArrival();

  return (
    <>
      <primitive object={objects.background} attach="background" />
      <primitive object={objects.shop.shop} />
      <primitive object={objects.street.street} />
    </>
  );
}

function createObjects(lettering: Lettering) {
  const shop = createShop(lettering);
  const street = createStreet(lettering);
  street.street.position.z = SHOP_DEPTH;
  return {
    shop,
    street,
    /** What shows behind everything. */
    background: new Color(NIGHT),
    dispose: () => {
      [shop.shop, street.street].forEach(freeObject);
      shop.dispose();
    },
  };
}

type ShopObjects = ReturnType<typeof createObjects>;

/** The camera follows the scroll of the page. Draws while something moves, and stops once all of it rests. */
function useWalk(tour: Tour, { shop, street, background }: ShopObjects, turning: Turning) {
  const placeRef = useRef<number | null>(null);
  const [stride] = useState(createStride);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);

  useFrame(({ camera }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const step = Math.min(elapsed, LONGEST_FRAME);
    const [prefersLessMotion, target] = [tour.prefersLessMotion(), tour.place()];
    const from = prefersLessMotion ? target : (placeRef.current ?? target);
    const place = approach(from, target, step);
    placeRef.current = place;
    // With less motion, the camera goes from stop to stop without a walk.
    if (prefersLessMotion) stride.stand();
    const ground = prefersLessMotion ? null : stride.walkTo(place, step);
    if (ground) playFootstep(ground);
    placeCamera(camera, { place, head: stride.head() });
    background.set(place < 1 ? NIGHT : INSIDE);

    tour.advance(step);
    const opening = tour.opening();
    if (opening.phase === 'shut') turning.restart();
    const isTurned = turning.advance(step);
    shop.show(camera, { place, opening, turn: turning.angle({ prefersLessMotion }) });
    const isProductMoving = opening.phase !== 'shut' && (!prefersLessMotion || opening.phase !== 'open' || isTurned);
    const isRaining = street.show({ place, doorsOpening: tour.doorsOpening(), elapsed: step, prefersLessMotion });
    if (place !== target || !stride.isStill() || isProductMoving || isRaining) invalidate();
  });
}

const FOG_BEAT = 400;
const MILLISECONDS = 1000;

/** The fog comes back little by little on the glasses that nobody touches any more. */
function useFogReturn(tour: Tour, fridges: ShopFridge[]) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(
    () =>
      followBeat(() => {
        const fogging = tour.letFogReturn(FOG_BEAT / MILLISECONDS);
        if (fogging.length === 0) return;
        for (const { fogged } of fridges.filter(({ project }) => fogging.includes(project))) fogged.thicken();
        invalidate();
      }, FOG_BEAT),
    [tour, fridges, invalidate],
  );
}
