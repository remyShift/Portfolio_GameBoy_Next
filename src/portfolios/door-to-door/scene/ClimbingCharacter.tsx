'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { followBeat } from '@/scene/followBeat';
import { floorAt, poseOf } from '../character';
import type { FloorsCopy } from '../floorCopy';
import { type Floor, FLOORS } from '../looks';
import type { Tour } from '../tour';
import { type Building, createBuilding } from './building/building';
import { type DoorZones, doorZonesIn } from './doorZones';
import { createPuppet, type Puppet } from './puppet';
import { placeCamera, shotsIn } from './shots';
import { useHandFont } from './useHandFont';

// Why: the first frame after a rest counts all the time spent without drawing.
const LONGEST_FRAME = 1 / 20;
// How long the lines keep still between two drawings of the building.
const MILLISECONDS_BETWEEN_DRAWINGS = 260;
const MILLISECONDS_BEFORE_CUTTING = 500;
// What covers the building, in pixels: the title, and the panel of the floors. The panel is at the bottom of a phone held
// upright, over the bar of its browser, and on the side of a wider screen.
const TITLE_HEIGHT = 52;
const PANEL = { height: 170, width: 130 };
// The words of a door and the address of the last one, over the panel. On a wider screen they are beside the door.
const WORDS_HEIGHT = 150;
const INVITATION_HEIGHT = 230;
// The last door says less on a screen that is not as high as this, for the address to fit: see its words.
const SHORT_SCREEN = { height: 700, invitation: 180 };

export interface ClimbingCharacterProps {
  tour: Tour;
  floors: FloorsCopy;
  /** What is heard each time a door is slammed. */
  refusal: string;
  /** Told where the doors are on the screen each time the camera moves. */
  onDoorsMove: (zones: DoorZones) => void;
}

/** The building and the character who climbs it. Drawn again while something moves, and for the lines to tremble. */
export default function ClimbingCharacter({ tour, floors, refusal, onDoorsMove }: ClimbingCharacterProps) {
  const [puppet] = useState(createPuppet);
  const [building] = useState(createBuilding);
  const showFromTheCamera = useTourCamera(tour, onDoorsMove);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => tour.onRequest(invalidate), [tour, invalidate]);

  useTremblingLines(building);
  useLooksInAdvance(puppet, tour);
  useLettering({ puppet, building, floors, refusal });

  useEffect(
    () => () => {
      puppet.dispose();
      building.dispose();
    },
    [puppet, building],
  );

  useFrame((_, elapsed) => {
    tour.advance(Math.min(elapsed, LONGEST_FRAME));
    const character = tour.character();
    const floor = floorAt(character.position);
    const [isRinging, jolt] = [tour.isRinging(), tour.jolt()];
    puppet.play(character, {
      pose: poseOf(character, { isRinging }),
      jolt,
      prefersLessMotion: tour.prefersLessMotion(),
    });
    if (isRinging) building.furnish(floor);
    building.openDoors(tour.openingOf);
    building.refuse(floor, { refusals: tour.refusals.get(), jolt });
    showFromTheCamera();
    if (!tour.isAtRest()) invalidate();
  });

  return (
    <>
      <primitive object={building.structure} />
      <primitive object={puppet.figure} />
    </>
  );
}

/** Draws the building again at a slow pace, unless nobody looks or the visitor prefers less motion. */
function useTremblingLines(building: Building) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const tremble = () => {
      building.redraw();
      invalidate();
    };
    return followBeat(tremble, MILLISECONDS_BETWEEN_DRAWINGS);
  }, [building, invalidate]);
}

/** Cuts the looks before they are worn: those of the floors next door at rest, and one further away as soon as it is asked for. */
function useLooksInAdvance(puppet: Puppet, tour: Tour) {
  useEffect(() => {
    const stopWaiting = tour.floor.subscribe(() => puppet.prepare(tour.floor.get()));
    const stopFollowing = followBeat(() => {
      if (tour.isAtRest()) closestFloorsTo(tour.floor.get()).forEach(puppet.prepare);
    }, MILLISECONDS_BEFORE_CUTTING);
    return () => {
      stopWaiting();
      stopFollowing();
    };
  }, [puppet, tour]);
}

interface Lettered extends Pick<ClimbingCharacterProps, 'floors' | 'refusal'> {
  puppet: Puppet;
  building: Building;
}

/** Writes on the cooler and on the plates as soon as the font is there. */
function useLettering({ puppet, building, floors, refusal }: Lettered) {
  const invalidate = useThree((state) => state.invalidate);
  const fontFamily = useHandFont();

  useEffect(() => {
    if (!fontFamily) return;
    puppet.letterCooler(fontFamily);
    building.letter({ floors, refusal }, fontFamily);
    invalidate();
  }, [puppet, building, fontFamily, floors, refusal, invalidate]);
}

/** Returns what moves the camera to where the character is. */
function useTourCamera(tour: Tour, onDoorsMove: (zones: DoorZones) => void): () => void {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const shots = useMemo(() => {
    const { width, height } = size;
    const isWide = width > height;
    const invitation = height < SHORT_SCREEN.height ? SHORT_SCREEN.invitation : INVITATION_HEIGHT;
    const covered = isWide
      ? { bottom: 0.03, side: PANEL.width / width, words: 0, invitation: 0 }
      : { bottom: PANEL.height / height, side: 0, words: WORDS_HEIGHT / height, invitation: invitation / height };
    return camera instanceof PerspectiveCamera
      ? shotsIn({ fov: camera.fov, aspect: width / height }, { top: TITLE_HEIGHT / height, ...covered })
      : null;
  }, [camera, size]);

  return () => {
    if (!shots || !(camera instanceof PerspectiveCamera)) return;
    const { position } = tour.character();
    placeCamera(camera, shots, { position, closeness: tour.closenessTo(floorAt(position)) });
    onDoorsMove(doorZonesIn(camera, size));
  };
}

function closestFloorsTo(floor: Floor): Floor[] {
  const number = FLOORS.indexOf(floor);
  return FLOORS.slice(Math.max(number - 1, 0), number + 2);
}
