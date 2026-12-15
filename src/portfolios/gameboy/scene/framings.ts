import { Euler, Quaternion, Vector3 } from 'three';
import { fitShot, type Reach, type Shot } from '@/scene/fitShot';
import { SIDEWAYS_LIMITS, TILT_LIMITS, type Turn } from '../consoleMotion';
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

type Shots = Record<Framing, Shot>;

/** How to see the whole console at each stop: from close when it is in place, from further away when it is turned. */
export interface Framings {
  inPlace: Shots;
  turned: Shots;
}

const VIEWS: Record<Framing, View> = { closed: CLOSED, threeQuarter: THREE_QUARTER, play: PLAY, screen: SCREEN };
// The middle of the open console, lid included: turned around anything else, it would swing from side to side.
const PIVOT = new Vector3(0, 0, -0.45);
// Turned, a corner may leave the view a little: better than a console that shrinks under the finger.
const ROOM_TO_TURN = 1.14;
// Turned this far, or to the limit of its stop, the console is seen from as far as it ever is.
const WIDEST_TURN = 0.8;
const SWEEP = Array.from({ length: 13 }, (_, step) => step / 6 - 1);

/** The framings in a view this wide and this high. They never depend on how the console is turned: the camera keeps still. */
export function framingsIn(halfWidth: number, halfHeight: number): Framings {
  const side = halfWidth * (1 - 2 * MARGIN);
  const edge = halfHeight * (1 - 2 * MARGIN);
  const reach: Reach = { top: edge, bottom: edge, side };
  const reachUnderTheTitle: Reach = { ...reach, top: halfHeight * (1 - 2 * ROOM_FOR_THE_TITLE) };
  const shotOf = (framing: Framing, turns: readonly Turn[], room: Reach = reach) =>
    fitShot(pointsTurned(VIEWS[framing], turns), VIEWS[framing], framing === 'closed' ? reachUnderTheTitle : room);
  const inPlace = shotsOf((framing) => shotOf(framing, [{ sideways: 0, tilt: 0 }]));
  const roomToTurn = { top: edge * ROOM_TO_TURN, bottom: edge * ROOM_TO_TURN, side: side * ROOM_TO_TURN };

  return {
    inPlace,
    // Only where it turns all the way round: where one plays, it barely moves.
    turned: { ...inPlace, threeQuarter: shotOf('threeQuarter', turnsAt('threeQuarter'), roomToTurn) },
  };
}

/** From 0 for the camera in place to 1 for the one that leaves room to turn. */
export function stepBackFor({ sideways, tilt }: Turn, limits: Turn): number {
  const partOf = (angle: number, limit: number) => (limit > 0 ? Math.min(Math.abs(angle) / limit, 1) : 0);
  const part = Math.max(partOf(sideways, Math.min(limits.sideways, WIDEST_TURN)), partOf(tilt, limits.tilt));
  return part * part * (3 - 2 * part);
}

function shotsOf(shotOf: (framing: Framing) => Shot): Shots {
  return {
    closed: shotOf('closed'),
    threeQuarter: shotOf('threeQuarter'),
    play: shotOf('play'),
    screen: shotOf('screen'),
  };
}

function turnsAt(framing: Framing): Turn[] {
  return SWEEP.flatMap((part) =>
    [-1, 1].map((lean) => ({ sideways: part * SIDEWAYS_LIMITS[framing], tilt: lean * TILT_LIMITS[framing] })),
  );
}

function pointsTurned({ points, azimuth }: View, turns: readonly Turn[]): Vector3[] {
  return turns.flatMap((turn) => {
    const rotation = rotationOf(turn, azimuth);
    const place = placeOf(rotation);
    return points.map((point) => point.clone().applyQuaternion(rotation).add(place));
  });
}

/** Sideways around the console itself, and leaning towards a camera that looks from this azimuth. */
export function rotationOf({ sideways, tilt }: Turn, azimuth: number): Quaternion {
  const leaningAxis = new Vector3(1, 0, 0).applyAxisAngle(UP, azimuth);
  return new Quaternion().setFromAxisAngle(leaningAxis, tilt).multiply(new Quaternion().setFromAxisAngle(UP, sideways));
}

/** Where the console goes so that it turns around its middle. */
export function placeOf(rotation: Quaternion): Vector3 {
  return PIVOT.clone().sub(PIVOT.clone().applyQuaternion(rotation));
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
