import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import { BOX_HEIGHT, PILE } from '../pile';
import { STOPS } from '../stops';
import type { Covered } from '../controls/useCovering';
import { BOX_DEPTH } from './boxShape';

/** What the camera looks at from a stop, and how much of it has to fit on the screen. */
interface Shot {
  target: [number, number, number];
  /** Around the pile, and above the floor, in radians. */
  azimuth: number;
  elevation: number;
  /** What has to fit, in the units of the scene. */
  width: number;
  height: number;
  /** Moves the picture aside, as a part of the screen, to leave room for what is written over it. */
  aside: [number, number];
}

/** From the top of the pile: each box is seen from one side, then the other. */
const AZIMUTHS = [-0.46, 0.42, -0.38, 0.46, -0.42];
/** A phone held upright, or a screen that lies down. */
export type Screen = 'upright' | 'lying';

// Of the screen, under what will be written at the empty box.
const COVERED_AT_THE_EMPTY_BOX = 0.3;

function topShot(screen: Screen): Shot {
  const isUpright = screen === 'upright';
  const [height, aside] = isUpright ? [12.2, 0] : [8.6, -0.17];
  return {
    target: [0, isUpright ? 4.55 : 3.7, 0],
    azimuth: -0.5,
    elevation: 0.04,
    width: 4.1,
    height,
    aside: [aside, 0],
  };
}

function boxShot(index: number, screen: Screen): Shot {
  const azimuth = AZIMUTHS[index] ?? 0;
  const target: Shot['target'] = [
    Math.sin(azimuth) * 0.8,
    (PILE.length - 1 - index) * BOX_HEIGHT + BOX_HEIGHT / 2,
    0.9,
  ];
  return { target, azimuth, elevation: 0.13, width: 3.3, height: screen === 'upright' ? 4.2 : 3.7, aside: [0, 0.035] };
}

function gaugeShot(screen: Screen, gauge: number): Shot {
  if (screen === 'lying')
    return { target: [-0.3, 0, 5.2], azimuth: 0.3, elevation: 0.74, width: 4, height: 5.4, aside: [-0.16, 0] };
  return {
    target: [-0.3, 0, 5.35],
    azimuth: 0.1,
    elevation: 0.98,
    width: 3.5,
    height: 5.5 / (1 - gauge),
    aside: [0, gauge / 2],
  };
}

function emptyBoxShot(screen: Screen): Shot {
  if (screen === 'lying')
    return { target: [4.4, 1.75, 1.6], azimuth: -0.2, elevation: 0.42, width: 5, height: 7.6, aside: [-0.17, 0] };
  const covered = COVERED_AT_THE_EMPTY_BOX;
  const height = 7.4 / (1 - covered);
  return { target: [4.5, 1.75, 1.5], azimuth: -0.12, elevation: 0.46, width: 4.5, height, aside: [0, covered / 2] };
}

function shotAt(stopNumber: number, { screen, covered }: Pick<Moment, 'screen' | 'covered'>): Shot {
  const stop = STOPS[stopNumber];
  if (stop === 'top' || stop === undefined) return topShot(screen);
  if (stop === 'gauge') return gaugeShot(screen, covered.gauge);
  if (stop === 'empty-box') return emptyBoxShot(screen);
  return boxShot(PILE.indexOf(stop), screen);
}

// How much further the camera stands as the page opens, while the boxes fall.
const STEP_BACK = 5;
const ARRIVAL_SECONDS = 2.2;
const LOWEST = 0.35;

interface Moment {
  /** In stops from the top of the pile. */
  place: number;
  screen: Screen;
  /** Seconds since the page opened. */
  arrival: number;
  /** While a box is out: how far the pile has gone aside, from 0 to 1. */
  opened: number;
  covered: Covered;
}

// How far the camera moves sideways to leave the pile aside, while a box is open, and turns a little more.
const ASIDE = { upright: 5.6, lying: 8.5 };
const TURNING_ASIDE = 0.1;
// Where the picture goes while a box is open: under it on a phone, its story on the right of a wide screen.
const ASIDE_OF_THE_STORY = -0.17;

/** Where the camera is at a place of the visit, between two stops. Returns what it looks at, and how far aside. */
export function placeCamera(camera: PerspectiveCamera, moment: Moment) {
  const { place, screen, arrival, opened, covered } = moment;
  const from = Math.min(Math.floor(place), STOPS.length - 2);
  const [before, after] = [shotAt(from, moment), shotAt(from + 1, moment)];
  const along = MathUtils.smoothstep(place - from, 0, 1);
  const mix = (start: number, end: number) => MathUtils.lerp(start, end, along);
  const target = new Vector3(...before.target.map((value, axis) => mix(value, after.target[axis] ?? value)));
  const azimuth = mix(before.azimuth, after.azimuth) + opened * TURNING_ASIDE;
  const elevation = mix(before.elevation, after.elevation);
  const slope = Math.tan((camera.fov * Math.PI) / 360);
  const fitting = Math.max(
    mix(before.width, after.width) / 2 / (slope * camera.aspect),
    mix(before.height, after.height) / 2 / slope,
  );
  // Why: halfway down the pile, the box in view comes forward, and needs a little more room.
  const forward = (BOX_DEPTH / 2) * MathUtils.clamp(2 - Math.abs(place - 3) / 2, 0, 1);
  const distance = fitting + forward + (1 - MathUtils.smoothstep(arrival, 0, ARRIVAL_SECONDS)) * STEP_BACK;
  const position = new Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  )
    .multiplyScalar(distance)
    .add(target);
  camera.position.set(position.x, Math.max(LOWEST, position.y), position.z);
  camera.lookAt(target);
  const isUpright = screen === 'upright';
  const truck = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(-opened * ASIDE[screen]);
  camera.position.add(truck);
  const asideOfTheStory = isUpright ? [0, covered.story / 2] : [ASIDE_OF_THE_STORY, 0];
  const aside = [0, 1].map((axis) =>
    MathUtils.lerp(mix(before.aside[axis]!, after.aside[axis]!), asideOfTheStory[axis]!, opened),
  );
  return { target, truck, azimuth, aside: [aside[0]!, aside[1]!] as const };
}
