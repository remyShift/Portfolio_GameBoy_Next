import type { Floor } from './looks';

/** What happens at a door at some moment after the character came to it. */
export interface Visit {
  isRinging: boolean;
  /** From 0 for a closed door to 1 for one that is wide open. */
  opening: number;
  /** How many times the door was slammed in their face. */
  refusals: number;
  /** How hard the wall still shakes after a door was slammed, from 1 to 0. */
  jolt: number;
  isOver: boolean;
}

/** A part of a visit, and how far open the door is at its end. */
interface Beat {
  seconds: number;
  opening: number;
  isRinging?: boolean;
  /** Starts with the door that hits its frame. */
  isRefusal?: boolean;
}

const RING: Beat = { seconds: 0.7, opening: 0, isRinging: true };
const WAIT: Beat = { seconds: 0.35, opening: 0 };
const SHOCK: Beat = { seconds: 0.45, opening: 0, isRefusal: true };
const WELCOME: Beat[] = [RING, { seconds: 0.8, opening: 1 }];
const REFUSAL: Beat[] = [RING, WAIT, { seconds: 0.5, opening: 0.2 }, { seconds: 0.1, opening: 0 }, SHOCK];
const VISITS: Partial<Record<Floor, Beat[]>> = { 'school-42': [...REFUSAL, WAIT, ...REFUSAL] };

/** The visit of a floor, some seconds after its start. */
export function visitAfter(seconds: number, floor: Floor): Visit {
  let left = seconds;
  let opening = 0;
  let refusals = 0;

  for (const { isRinging = false, isRefusal = false, ...beat } of VISITS[floor] ?? WELCOME) {
    if (isRefusal) refusals += 1;
    if (left < beat.seconds) {
      const share = left / beat.seconds;
      return {
        isRinging,
        opening: opening + (beat.opening - opening) * easeOut(share),
        refusals,
        jolt: isRefusal ? 1 - share : 0,
        isOver: false,
      };
    }
    left -= beat.seconds;
    opening = beat.opening;
  }
  return { isRinging: false, opening, refusals, jolt: 0, isOver: true };
}

function easeOut(share: number): number {
  return 1 - (1 - share) * (1 - share);
}
