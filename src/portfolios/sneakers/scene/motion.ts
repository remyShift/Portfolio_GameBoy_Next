import { MathUtils } from 'three';
import { arrivingPile, isPileAtRest, pileAfter, restingPile } from '../fall';
import { PILE } from '../pile';

/** How a box of the pile turns and comes forward, on top of how it falls. */
interface BoxPose {
  /** From 0 to 1, as it comes to be the one in view. */
  focus: number;
  /** How far it has followed the finger that turns the pile, in radians. */
  twist: number;
  /** Around the pile, in radians. */
  yaw: number;
}

/** From the top of the pile: each box a little askew, one way or the other. */
const RESTING_YAWS = [-0.15, 0.2, -0.1, 0.17, -0.07];
// As the page opens, the boxes fall turned further, and straighten as they land.
const FALLING_YAW = 1.4;
// Seconds.
const ARRIVAL = 2.4;
// Below that, nobody sees it move.
const TOO_SMALL_TO_SEE = 1e-4;

/** Moves `current` towards `target`, faster with a higher rate, and lands on it once nobody can see the difference. */
function approach(current: number, [target, rate]: [number, number], elapsed: number): number {
  const next = MathUtils.damp(current, target, rate, elapsed);
  return Math.abs(next - target) < TOO_SMALL_TO_SEE ? target : next;
}

/** Everything that moves on the pile without being the domain's: the camera catching up, the twist, the lean. */
export function createMotion({ place, prefersLessMotion }: { place: number; prefersLessMotion: boolean }) {
  let state = {
    place,
    /** How fast the visit goes down the pile: the boxes lean against it. */
    lean: 0,
    arrival: prefersLessMotion ? ARRIVAL : 0,
    spin: 0,
    spinSpeed: 0,
    isHeld: false,
    fall: prefersLessMotion ? restingPile() : arrivingPile(),
    poses: RESTING_YAWS.map((yaw, index): BoxPose => ({
      focus: 0,
      twist: 0,
      yaw: prefersLessMotion ? yaw : yaw + (index % 2 ? 1 : -1) * FALLING_YAW,
    })),
  };
  let isMoving = true;

  return {
    get: () => state,
    isMoving: () => isMoving,
    hold: () => {
      state = { ...state, isHeld: true, spinSpeed: 0 };
    },
    /** By a part of the width of the screen. */
    turn: (part: number) => {
      const angle = part * 3.4;
      state = { ...state, spin: state.spin + angle, spinSpeed: angle * 26 };
    },
    letGo: () => {
      state = { ...state, isHeld: false };
    },
    advance: (elapsed: number, visit: { place: number; prefersLessMotion: boolean; azimuth: number }) => {
      const before = state;
      state = { ...state, ...visited(state, visit, elapsed) };
      // For who prefers less motion, the box in view is at once where the camera jumps, and the pile turns in one piece.
      const posing = visit.prefersLessMotion ? Infinity : elapsed;
      state = { ...state, ...turned(state, posing), fall: pileAfter(state.fall, elapsed) };
      state = { ...state, poses: posed(state, { azimuth: visit.azimuth, elapsed: posing }) };
      isMoving = state.isHeld || !isPileAtRest(state.fall) || state.arrival < ARRIVAL || hasMoved(before, state);
    },
  };
}

/** Where everything is at an image. */
export type Motion = ReturnType<ReturnType<typeof createMotion>['get']>;

function visited(
  state: Motion,
  { place, prefersLessMotion }: { place: number; prefersLessMotion: boolean },
  elapsed: number,
) {
  const next = prefersLessMotion ? place : approach(state.place, [place, 6.5], elapsed);
  const speed = MathUtils.clamp((next - state.place) / Math.max(elapsed, 0.001), -5, 5);
  return {
    place: next,
    lean: prefersLessMotion ? 0 : approach(state.lean, [speed, 6], elapsed),
    arrival: state.arrival + elapsed,
  };
}

/** Let go, the pile comes back the way it was. */
function turned({ spin, spinSpeed, isHeld }: Motion, elapsed: number) {
  if (isHeld) return { spin, spinSpeed };
  if (elapsed === Infinity) return { spin: 0, spinSpeed: 0 };
  return {
    spin: approach(spin, [0, 1.8], elapsed) + spinSpeed * elapsed,
    spinSpeed: approach(spinSpeed, [0, 3.5], elapsed),
  };
}

function easeInOut(part: number): number {
  return part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2;
}

/** The box in view comes forward and turns to the camera. The finger turns it first, and the others after. */
function posed({ place, spin, arrival, poses }: Motion, { azimuth, elapsed }: { azimuth: number; elapsed: number }) {
  const inView = MathUtils.clamp(place - 1, 0, PILE.length - 1);
  const settling = MathUtils.smoothstep(arrival, 0.4, ARRIVAL);
  return poses.map(({ focus, twist, yaw }, index) => {
    const closeness = MathUtils.clamp(1 - Math.abs(place - index - 1), 0, 1);
    const nextFocus = approach(focus, [easeInOut(closeness), 9], elapsed);
    const nextTwist = approach(twist, [spin, 13 - Math.abs(index - inView) * 2.4], elapsed);
    const facing = MathUtils.lerp(RESTING_YAWS[index] ?? 0, azimuth * 0.62, nextFocus) + nextTwist;
    return { focus: nextFocus, twist: nextTwist, yaw: approach(yaw, [facing, settling * 14 + 1], elapsed) };
  });
}

function hasMoved(before: Motion, after: Motion): boolean {
  const values = (state: Motion) => [
    state.place,
    state.lean,
    state.spin,
    state.spinSpeed,
    ...state.poses.flatMap(({ focus, twist, yaw }) => [focus, twist, yaw]),
  ];
  const [was, is] = [values(before), values(after)];
  return is.some((value, index) => value !== was[index]);
}
