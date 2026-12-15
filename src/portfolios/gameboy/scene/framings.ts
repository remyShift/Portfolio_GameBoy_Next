import { Euler, Quaternion, Vector3 } from 'three';
import { fitShot, type Reach, type Shot } from '@/scene/fitShot';
import type { Turn } from '../consoleMotion';
import type { Framing } from '../journey';

const UP = new Vector3(0, 1, 0);

const LID_OPEN = -0.35;
const LID_HINGE = new Vector3(0, 0.56, -1.84);

export const LID_ANGLES: Record<Framing, number> = {
  closed: Math.PI / 2,
  threeQuarter: LID_OPEN,
  play: LID_OPEN,
  screen: LID_OPEN,
};

const BASE = cornersOf(new Vector3(-2, -0.34, -2.1), new Vector3(2, 0.35, 2.1));
const CARTRIDGE = cornersOf(new Vector3(-0.85, -0.12, 2), new Vector3(0.85, 0.14, 2.24));
const LID = cornersOf(new Vector3(-2, 0.3, -0.22), new Vector3(2, 3.94, 0.22));
const CHARM = [new Vector3(2.38, 3.3, 0)];
const SCREEN_GLASS = cornersOf(new Vector3(-1.6, 0.98, 0.16), new Vector3(1.6, 3.66, 0.16));

const MARGIN = 0.015;
const ROOM_FOR_THE_TITLE = 0.18;

interface View {
  points: Vector3[];
  azimuth: number;
  elevation: number;
}

const OPEN_CONSOLE = [...BASE, ...CARTRIDGE, ...onLid([...LID, ...CHARM], LID_OPEN)];
const CLOSED_CONSOLE = [...BASE, ...CARTRIDGE, ...onLid([...LID, ...CHARM], LID_ANGLES.closed)];

// From behind, where the stickers of the lid read the right way up.
const CLOSED: View = { points: CLOSED_CONSOLE, azimuth: 2.7, elevation: 1 };
const THREE_QUARTER: View = { points: OPEN_CONSOLE, azimuth: 0.4, elevation: 0.7 };
// High enough for a round button to be as tall as a finger, low enough to read the screen.
const PLAY: View = { points: OPEN_CONSOLE, azimuth: 0, elevation: 1.01 };
const SCREEN: View = { points: onLid(SCREEN_GLASS, LID_OPEN), azimuth: 0, elevation: -LID_OPEN };

/** How to see the console at each stop, whole even when turned, in a view this wide and this high. */
export function shotsIn(halfWidth: number, halfHeight: number, turn: Turn): Record<Framing, Shot> {
  const side = halfWidth * (1 - 2 * MARGIN);
  const edge = halfHeight * (1 - 2 * MARGIN);
  const reach: Reach = { top: edge, bottom: edge, side };
  const reachUnderTheTitle: Reach = { ...reach, top: halfHeight * (1 - 2 * ROOM_FOR_THE_TITLE) };

  return {
    closed: shotOf(CLOSED, turn, reachUnderTheTitle),
    threeQuarter: shotOf(THREE_QUARTER, turn, reach),
    play: shotOf(PLAY, turn, reach),
    screen: shotOf(SCREEN, turn, reach),
  };
}

function shotOf({ points, ...angles }: View, turn: Turn, reach: Reach): Shot {
  const rotation = rotationOf(turn, angles.azimuth);
  const turnedPoints = points.map((point) => point.clone().applyQuaternion(rotation));
  return fitShot(turnedPoints, angles, reach);
}

/** Sideways around the console itself, and leaning towards a camera that looks from this azimuth. */
export function rotationOf({ sideways, tilt }: Turn, azimuth: number): Quaternion {
  const leaningAxis = new Vector3(1, 0, 0).applyAxisAngle(UP, azimuth);
  return new Quaternion().setFromAxisAngle(leaningAxis, tilt).multiply(new Quaternion().setFromAxisAngle(UP, sideways));
}

function onLid(points: Vector3[], angle: number): Vector3[] {
  return points.map((point) =>
    point
      .clone()
      .applyEuler(new Euler(angle, 0, 0))
      .add(LID_HINGE),
  );
}

function cornersOf(low: Vector3, high: Vector3): Vector3[] {
  return [low.x, high.x].flatMap((x) =>
    [low.y, high.y].flatMap((y) => [low.z, high.z].map((z) => new Vector3(x, y, z))),
  );
}
