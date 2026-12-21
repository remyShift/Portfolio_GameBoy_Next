import { MathUtils } from 'three';
import { PILE } from '../pile';
import { COVERED_AT_FIRST, type Covered } from '../controls/useCovering';
import { easeInOut } from './easing';

/** How a box of the pile turns and comes forward, on top of how it falls. */
interface BoxPose {
  /** From 0 to 1, as it comes to be the one in view. */
  focus: number;
  /** How far it has followed the finger that turns the pile, in radians. */
  twist: number;
  /** Around the pile, in radians. */
  yaw: number;
  /** From 0 to 1, as it comes out a little under the mouse. */
  hover: number;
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

const NOTHING_HOVERED: number | null = null;
/** In pixels. Wider than this, a finger across the screen turns as much as it would across this many. */
export const WIDEST_TURN = 700;
// How far a finger across the whole screen turns the pile, or the object of an open box, in radians.
const TURN_BY_SCREEN = 3.4;

/** The parts of a phone's screen that the cards of the gauge and of the empty box cover, which the camera leaves them. */
type Framed = Pick<Covered, 'gauge' | 'emptyBox'>;

/** Where the visit is, as the domain says: the place down the pile, and the month where the cursor of the gauge stands. */
interface Visit {
  place: number;
  /** Since January 2020. */
  month: number;
  /** As the cards are measured. */
  framed: Framed;
  prefersLessMotion: boolean;
}

/**
 * Everything that moves on the pile without being the domain's: the camera catching up, the twist, the lean, the cursor
 * of the gauge sliding.
 */
export function createMotion(start: Omit<Visit, 'framed'>) {
  let state = stateAtTheStart(start);
  let isMoving = true;

  return {
    get: () => state,
    isMoving: () => isMoving,
    hold: () => {
      state = { ...state, isHeld: true, spinSpeed: 0, objectTurnSpeed: 0 };
    },
    /** By a part of the width of the screen. */
    turn: (part: number) => {
      const angle = part * TURN_BY_SCREEN;
      state = { ...state, spin: state.spin + angle, spinSpeed: angle * 26 };
    },
    /** The object of the open box, which keeps turning a little once let go. */
    turnObject: (part: number) => {
      const angle = part * TURN_BY_SCREEN;
      state = { ...state, objectTurn: state.objectTurn + angle, objectTurnSpeed: angle * 45 };
    },
    /** A box that opens shows its object from the front. */
    straightenObject: () => {
      state = { ...state, objectTurn: 0, objectTurnSpeed: 0 };
    },
    hover: (index: number | null) => {
      state = { ...state, hovered: index };
    },
    letGo: () => {
      state = { ...state, isHeld: false };
    },
    advance: (elapsed: number, visit: Visit & { azimuth: number }) => {
      const before = state;
      state = { ...state, ...visited(state, visit, elapsed) };
      // For who prefers less motion, the box in view is at once where the camera jumps, and the pile turns in one piece.
      const posing = visit.prefersLessMotion ? Infinity : elapsed;
      state = { ...state, ...turned(state, posing), ...objectTurned(state, elapsed) };
      state = { ...state, poses: posed(state, { azimuth: visit.azimuth, elapsed: posing }) };
      isMoving = state.isHeld || state.arrival < ARRIVAL || hasMoved(before, state);
    },
  };
}

/** The visit as the page opens: the boxes are still falling, turned, unless the visitor prefers less motion. */
function stateAtTheStart({ place, month, prefersLessMotion }: Omit<Visit, 'framed'>) {
  return {
    place,
    /** Where the cursor of the gauge is drawn, in months since January 2020. */
    measured: month,
    /** The room that the camera leaves to the cards, which grow with a title or a button on two lines. */
    framed: { gauge: COVERED_AT_FIRST.gauge, emptyBox: COVERED_AT_FIRST.emptyBox },
    /** How fast the visit goes down the pile: the boxes lean against it. */
    lean: 0,
    arrival: prefersLessMotion ? ARRIVAL : 0,
    spin: 0,
    spinSpeed: 0,
    isHeld: false,
    /** The box under the mouse, which comes out a little. */
    hovered: NOTHING_HOVERED,
    /** How far the finger has turned the object of the open box, in radians. */
    objectTurn: 0,
    objectTurnSpeed: 0,
    poses: RESTING_YAWS.map((yaw, index): BoxPose => ({
      focus: 0,
      twist: 0,
      yaw: prefersLessMotion ? yaw : yaw + (index % 2 ? 1 : -1) * FALLING_YAW,
      hover: 0,
    })),
  };
}

/** Where everything is at an image. */
export type Motion = ReturnType<ReturnType<typeof createMotion>['get']>;

function visited(state: Motion, { place, month, framed, prefersLessMotion }: Visit, elapsed: number) {
  const next = prefersLessMotion ? place : approach(state.place, [place, 6.5], elapsed);
  const speed = MathUtils.clamp((next - state.place) / Math.max(elapsed, 0.001), -5, 5);
  return {
    place: next,
    measured: prefersLessMotion ? month : approach(state.measured, [month, 7], elapsed),
    framed: prefersLessMotion
      ? framed
      : {
          gauge: approach(state.framed.gauge, [framed.gauge, 7], elapsed),
          emptyBox: approach(state.framed.emptyBox, [framed.emptyBox, 7], elapsed),
        },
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

/** Let go, the object of the open box slows down until it stops. */
function objectTurned({ objectTurn, objectTurnSpeed }: Motion, elapsed: number) {
  return {
    objectTurn: objectTurn + objectTurnSpeed * elapsed,
    objectTurnSpeed: approach(objectTurnSpeed, [0, 2.2], elapsed),
  };
}

/** The box in view comes forward and turns to the camera. The finger turns it first, and the others after. */
function posed(state: Motion, { azimuth, elapsed }: { azimuth: number; elapsed: number }) {
  const { place, spin, arrival, poses, hovered } = state;
  const inView = MathUtils.clamp(place - 1, 0, PILE.length - 1);
  const settling = MathUtils.smoothstep(arrival, 0.4, ARRIVAL);
  return poses.map(({ focus, twist, yaw, hover }, index) => {
    const closeness = MathUtils.clamp(1 - Math.abs(place - index - 1), 0, 1);
    const nextFocus = approach(focus, [easeInOut(closeness), 9], elapsed);
    const nextTwist = approach(twist, [spin, 13 - Math.abs(index - inView) * 2.4], elapsed);
    const facing = MathUtils.lerp(RESTING_YAWS[index] ?? 0, azimuth * 0.62, nextFocus) + nextTwist;
    return {
      focus: nextFocus,
      twist: nextTwist,
      yaw: approach(yaw, [facing, settling * 14 + 1], elapsed),
      hover: approach(hover, [hovered === index ? 1 : 0, 10], elapsed),
    };
  });
}

function hasMoved(before: Motion, after: Motion): boolean {
  const values = (state: Motion) => [
    state.place,
    state.measured,
    state.framed.gauge,
    state.framed.emptyBox,
    state.lean,
    state.spin,
    state.spinSpeed,
    state.objectTurn,
    ...state.poses.flatMap(({ focus, twist, yaw, hover }) => [focus, twist, yaw, hover]),
  ];
  const [was, is] = [values(before), values(after)];
  return is.some((value, index) => value !== was[index]);
}
