import { MathUtils } from 'three';

// How far a finger across the whole screen turns the product, in radians.
const TURN_BY_SCREEN = 3.4;
const FULL_TURN = Math.PI * 2;
// Radians per second under which nobody sees it turn.
const TOO_SLOW_TO_SEE = 0.01;

/** How the product that is out turns: by itself, a little on each side, and as far as the finger takes it. */
export function createTurning() {
  let [byHand, speed, time] = [0, 0, 0];
  let isHeld = false;

  return {
    /** From its front, for the next product. */
    restart: () => {
      [byHand, speed, time] = [0, 0, 0];
    },
    hold: () => {
      isHeld = true;
      speed = 0;
    },
    /** By a part of the width of the screen. */
    turn: (part: number) => {
      byHand += part * TURN_BY_SCREEN;
      speed = part * TURN_BY_SCREEN * 45;
    },
    letGo: () => {
      isHeld = false;
    },
    /** Returns whether the hand still makes it turn. */
    advance: (elapsed: number): boolean => {
      time += elapsed;
      if (!isHeld) byHand += speed * elapsed;
      speed = MathUtils.damp(speed, 0, 2.2, elapsed);
      return isHeld || Math.abs(speed) > TOO_SLOW_TO_SEE;
    },
    /** A full turn on its way out, then it sways. In radians. */
    angle: ({ prefersLessMotion }: { prefersLessMotion: boolean }) =>
      byHand + (prefersLessMotion ? 0 : FULL_TURN + Math.sin(time * 0.9) * 0.42),
  };
}

export type Turning = ReturnType<typeof createTurning>;
