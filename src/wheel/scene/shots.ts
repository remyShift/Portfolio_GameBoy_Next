import { type Camera, MathUtils, Vector3 } from 'three';
import { type Shot, turnOf } from '@/scene/fitShot';
import { ENTRY_SECONDS, type Stage } from '../draw';
import { SPIN_SECONDS } from '../spin';
import type { Portfolio } from '@/lib/portfolioChoice';
import type { Entrance } from './assembleWheel';

export const FIELD_OF_VIEW = 25;

const HALF_HEIGHT = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
// Half of what has to be in view around the wheel, with some air.
const HALF_WHEEL = { width: 3.47, height: 6 };

interface LastView {
  /** What has to be in view, around the entrance. */
  width: number;
  height: number;
  /** Where the entrance is on the screen, from its left and from its top. */
  at: [number, number];
}

/** What the camera sees when the wheel fades: as close as can be to the first image of the portfolio behind it. */
const LAST_VIEWS: Record<Portfolio, LastView> = {
  gameboy: { width: 0.5, height: 0.42, at: [0.5, 0.5] },
  'door-to-door': { width: 0.585, height: 0.84, at: [0.29, 0.47] },
};

const WHOLE_WHEEL: Shot = { x: 0.05, y: -0.85, z: 0, distance: 0, azimuth: -0.162, elevation: 0.133 };
const WINNER: Shot = { x: 0.04, y: 2.12, z: 0, distance: 9.4, azimuth: -0.164, elevation: 0.067 };

export interface Shots {
  wheel: Shot;
  winner: Shot;
  entrance: Shot;
}

interface Destination {
  portfolio: Portfolio;
  entrance: Entrance;
}

/** Where the camera stands for each moment, on a screen of these proportions (its width over its height). */
export function shotsFor({ portfolio, entrance }: Destination, proportions: number): Shots {
  const { place, facing } = entrance;
  const { width, height, at } = LAST_VIEWS[portfolio];
  const viewHeight = Math.max(height, width / proportions);
  return {
    wheel: {
      ...WHOLE_WHEEL,
      distance: Math.max(HALF_WHEEL.height, HALF_WHEEL.width / proportions) / HALF_HEIGHT,
    },
    winner: WINNER,
    entrance: {
      x: place.x + (0.5 - at[0]) * viewHeight * proportions,
      y: place.y + (at[1] - 0.5) * viewHeight,
      z: place.z,
      distance: viewHeight / 2 / HALF_HEIGHT,
      azimuth: Math.atan2(facing.x, facing.z),
      elevation: Math.asin(facing.y),
    },
  };
}

/** From the whole wheel to the winner while it slows down, then through its entrance. */
export function shotAt({ wheel, winner, entrance }: Shots, stage: Stage, seconds: number): Shot {
  if (stage === 'waiting') return wheel;
  if (stage === 'spinning') return blend(wheel, winner, 0.5 * easeBetween(SPIN_SECONDS * 0.35, SPIN_SECONDS, seconds));
  return blend(blend(wheel, winner, 0.5), entrance, easeBetween(0.15, ENTRY_SECONDS, seconds));
}

export function placeCamera(camera: Camera, shot: Shot) {
  const turned = turnOf(shot);
  camera.quaternion.setFromRotationMatrix(turned);
  camera.position
    .set(0, 0, shot.distance)
    .applyMatrix4(turned)
    .add(new Vector3(shot.x, shot.y, shot.z));
}

function easeBetween(start: number, end: number, seconds: number): number {
  return MathUtils.smoothstep(seconds, start, end);
}

function blend(from: Shot, to: Shot, part: number): Shot {
  // Why: closing in by the same share of what is left at each moment is what looks like a steady pace.
  const distance = from.distance * (to.distance / from.distance) ** part;
  // Why: what the camera aims at would slip out of view if it did not move at that pace too.
  const covered = (from.distance - distance) / (from.distance - to.distance);
  return {
    x: MathUtils.lerp(from.x, to.x, covered),
    y: MathUtils.lerp(from.y, to.y, covered),
    z: MathUtils.lerp(from.z, to.z, covered),
    distance,
    azimuth: MathUtils.lerp(from.azimuth, to.azimuth, part),
    elevation: MathUtils.lerp(from.elevation, to.elevation, part),
  };
}
