'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { approach } from '@/scene/approach';
import { freeObject } from '@/scene/freeObject';
import SceneCanvas from '@/scene/SceneCanvas';
import { useSceneArrival } from '@/scene/sceneArrival';
import { useReflections } from '@/scene/useReflections';
import type { Tour } from '../tour';
import type { Lettering } from './lettering';
import { SHOP_DEPTH } from './shop/plan';
import { createShop } from './shop/shop';
import { placeCamera } from './shots';
import { createStreet } from './street/street';
import { useLettering } from './useLettering';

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
  onFailure: (reason: unknown) => void;
}

export default function ShopScene({ tour, onFailure }: ShopSceneProps) {
  return (
    <SceneCanvas options={SCENE_OPTIONS} onUnavailable={onFailure}>
      <Reflections />
      <LetteredShop tour={tour} />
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

/** Waits for the fonts: a sign is painted once, with them. */
function LetteredShop({ tour }: { tour: Tour }) {
  const lettering = useLettering();
  return lettering && <BuiltShop tour={tour} lettering={lettering} />;
}

function BuiltShop({ tour, lettering }: { tour: Tour; lettering: Lettering }) {
  const objects = useMemo(() => createObjects(lettering), [lettering]);
  useEffect(() => () => objects.dispose(), [objects]);
  useWalk(tour, objects);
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
    dispose: () => [shop.shop, street.street].forEach(freeObject),
  };
}

type ShopObjects = ReturnType<typeof createObjects>;

/** The camera follows the scroll of the page. Draws while something moves, and stops once all of it rests. */
function useWalk(tour: Tour, { shop, street, background }: ShopObjects) {
  const placeRef = useRef<number | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => tour.onChange(invalidate), [tour, invalidate]);

  useFrame(({ camera }, elapsed) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const step = Math.min(elapsed, LONGEST_FRAME);
    const [prefersLessMotion, target] = [tour.prefersLessMotion(), tour.place()];
    const from = prefersLessMotion ? target : (placeRef.current ?? target);
    const place = approach(from, target, step);
    placeRef.current = place;
    placeCamera(camera, place);
    background.set(place < 1 ? NIGHT : INSIDE);
    shop.show(camera);
    const isRaining = street.show({ place, elapsed: step, prefersLessMotion });
    if (place !== target || isRaining) invalidate();
  });
}
