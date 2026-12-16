import { type Direction, nearestStopOn, stopAfterSpin } from './seats';
import { spinAt } from './spin';

/** How long the wheel takes to bring the portfolio that the visitor chose to the top. */
export const ROLL_SECONDS = 0.6;

export interface Launch {
  direction: Direction;
  /** A finger has already given the wheel its speed. */
  isThrown: boolean;
}

export interface Turning<Name> {
  /** How far the wheel has turned clockwise since the page opened, in turns. */
  turned: () => number;
  /** Follows a hand. */
  turnBy: (turns: number) => void;
  /** Launches it for it to stop with this name at the top. */
  spinTo: (name: Name, launch: Launch) => void;
  /** Brings this name to the top by the shortest way. */
  rollTo: (name: Name) => void;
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

  return {
    turned,
    turnBy: (turns) => {
      const place = turned() + turns;
      move(() => place);
    },
    spinTo: (name, { direction, isThrown }) => {
      const from = turned();
      const to = stopAfterSpin(name, { seats, turned: from, direction });
      move((since) => spinAt(since, { from, to, isThrown }));
    },
    rollTo: (name) => {
      const from = turned();
      const way = nearestStopOn(name, { seats, turned: from }) - from;
      move((since) => from + way * ease(Math.min(since / ROLL_SECONDS, 1)));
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
