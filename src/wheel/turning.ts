import { nearestSeat, nearestStopOn, stopAfterSpin } from './seats';
import { type Spin, spinAt } from './spin';

/** How long the wheel takes to bring a seat to the top when nobody spins it. */
export const ROLL_SECONDS = 0.6;

/** The wheel comes in turning, as if somebody had just let it go. A whole turn ends on the seat it started on. */
export const ARRIVAL: Spin = { turns: 1, seconds: 1.4, isThrown: true };

export interface Turning<Name> {
  /** How far the wheel has turned clockwise since the page opened, in turns. */
  turned: () => number;
  /** Stops where it is, under a hand. */
  hold: () => void;
  /** Follows a hand. */
  turnBy: (turns: number) => void;
  /** Spins, then a little further for this name to be at the top. */
  spinTo: (name: Name, spin: Spin) => void;
  /** Brings this name to the top by the shortest way. */
  rollTo: (name: Name) => void;
  /** Brings the nearest seat to the top. */
  settle: () => void;
  /** Comes in turning, and stops where it was. */
  arrive: () => void;
  advance: (elapsed: number) => void;
}

type Motion = (seconds: number) => number;

export function createTurning<Name>(seats: readonly Name[]): Turning<Name> {
  let motion: Motion = () => 0;
  let seconds = 0;
  const turned = () => motion(seconds);
  const move = (next: Motion) => {
    motion = next;
    seconds = 0;
  };
  const stayAt = (place: number) => move(() => place);
  const rollFrom = (from: number, to: number) => {
    move((since) => from + (to - from) * ease(Math.min(since / ROLL_SECONDS, 1)));
  };

  return {
    turned,
    hold: () => stayAt(turned()),
    turnBy: (turns) => stayAt(turned() + turns),
    spinTo: (name, spin) => {
      const from = turned();
      const turns = stopAfterSpin(name, { seats, turned: from, turns: spin.turns }) - from;
      move((since) => from + spinAt(since, { ...spin, turns }));
    },
    rollTo: (name) => rollFrom(turned(), nearestStopOn(name, { seats, turned: turned() })),
    settle: () => rollFrom(turned(), nearestSeat({ seats, turned: turned() })),
    arrive: () => {
      const from = turned() - ARRIVAL.turns;
      move((since) => from + spinAt(since, ARRIVAL));
    },
    advance: (elapsed) => {
      seconds += elapsed;
    },
  };
}

const SMOOTHSTEP = { squared: 3, cubed: 2 };

/** Slow at both ends. */
function ease(moment: number): number {
  return moment * moment * (SMOOTHSTEP.squared - SMOOTHSTEP.cubed * moment);
}
