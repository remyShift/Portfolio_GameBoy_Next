'use client';

import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Object3D } from 'three';
import { followBeat } from '@/scene/followBeat';
import { useObservable } from '@/scene/useObservable';
import { isDeckStill } from '@/portfolios/gameboy/cartridges/deck';
import { canReachButtons, type ConsoleMotion, type Visitor } from '@/portfolios/gameboy/consoleMotion';
import type { GameBoy } from '@/portfolios/gameboy/gameBoy';
import { blendAt, canReachCartridgesAt, poseAt } from '@/portfolios/gameboy/journey';
import { SHOWN_PROJECTS } from '@/portfolios/gameboy/mountain/mountainScreen';
import { nodeOf } from '../nodes';
import { cartridgeZonesIn } from './cartridgeZones';
import { floatingIn, placeOnItsWay } from './flight';
import { homesAt, homesIn } from './homes';
import { useCartridgeCopies } from './useCartridgeCopies';
import type { ProjectPictures } from './useProjectPictures';

// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// They float slowly enough for half the frames of a phone, which spares its battery.
const MILLISECONDS_BETWEEN_FLOATING_FRAMES = 33;
const PRESENCE = { closed: 0, threeQuarter: 1, play: 1, screen: 0 };

interface CartridgesProps {
  model: Object3D;
  gameBoy: GameBoy;
  pictures: ProjectPictures;
  visitorRef: RefObject<Visitor>;
  motionRef: RefObject<ConsoleMotion>;
}

/** A cartridge for each project: around the console, in its slot, or flying from one to the other. */
export default function Cartridges({ model, gameBoy, pictures, visitorRef, motionRef }: CartridgesProps) {
  const { cartridges, cartridgeZones } = gameBoy;
  const copies = useCartridgeCopies(model, pictures);
  const secondsRef = useRef(0);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const homes = useMemo(() => homesIn({ width, height }), [width, height]);

  useFloating(gameBoy);
  useEffect(() => cartridges.deck.subscribe(invalidate), [cartridges, invalidate]);

  useFrame(({ camera }, elapsed) => {
    const { prefersLessMotion, isHolding } = visitorRef.current;
    const passed = Math.min(elapsed, LONGEST_FRAME);
    cartridges.advance(prefersLessMotion ? Infinity : passed);
    if (!prefersLessMotion) secondsRef.current += passed;

    const { scrolled } = motionRef.current;
    const deck = cartridges.deck.get();
    const slot = nodeOf(model, 'Cartridge_Slot');
    const size = { width, height };
    const distance = camera.position.distanceTo(model.position);
    const present = homesAt(homes, blendAt(poseAt(scrolled), PRESENCE), size);
    model.updateMatrixWorld();
    camera.updateMatrixWorld();

    SHOWN_PROJECTS.forEach((project, index) => {
      const floating = { home: present[project], time: secondsRef.current, swing: index };
      const from = floatingIn({ camera, ...size, distance }, floating);
      placeOnItsWay(copies[project], deck.travels[project], { from, slot });
    });
    const slotInReach = canReachButtons(motionRef.current) ? slot : null;
    const zones = canReachCartridgesAt(scrolled)
      ? cartridgeZonesIn({ camera, ...size }, { homes, travels: deck.travels, slotInReach })
      : null;
    // Why: the pointer that drags the console may come from one of them.
    const areChanged = JSON.stringify(zones) !== JSON.stringify(cartridgeZones.get());
    if (areChanged && !isHolding) cartridgeZones.set(zones);
    if (!isDeckStill(deck)) invalidate();
  });

  return SHOWN_PROJECTS.map((project) => <primitive key={project} object={copies[project]} />);
}

/** Draws the scene regularly for as long as the cartridges can be seen to float. */
function useFloating({ cartridgeZones }: GameBoy) {
  const areInReach = useObservable(cartridgeZones) !== null;
  const invalidate = useThree((state) => state.invalidate);

  useEffect(
    () => (areInReach ? followBeat(invalidate, MILLISECONDS_BETWEEN_FLOATING_FRAMES) : undefined),
    [areInReach, invalidate],
  );
}
