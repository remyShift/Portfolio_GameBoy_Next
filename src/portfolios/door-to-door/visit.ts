import type { Floor } from './looks';

/** What happens at a door at some moment after the character came to it. */
export interface Visit {
  isRinging: boolean;
  /** From 0 for a closed door to 1 for one that is wide open. */
  opening: number;
  /** From 0 for a visitor who sees the whole landing to 1 for one who is close enough to read what is said there. */
  closeness: number;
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
  /** How close it brings the visitor, when that is not as much as the door is open. */
  closeness?: number;
  isRinging?: boolean;
  /** Starts with the door that hits its frame. */
  isRefusal?: boolean;
}

const RING: Beat = { seconds: 0.7, opening: 0, isRinging: true };
const WAIT: Beat = { seconds: 0.35, opening: 0 };
const SHOCK: Beat = { seconds: 0.45, opening: 0, isRefusal: true };
const WELCOME: Beat[] = [RING, { seconds: 0.8, opening: 1 }];
const COME_CLOSER: Beat = { seconds: 0.6, opening: 0, closeness: 1 };
const REFUSAL: Beat[] = [{ seconds: 0.4, opening: 0.2 }, { seconds: 0.1, opening: 0 }, SHOCK];
// Why: one ring for both refusals. With a second ring in between, the first no looked like the end of it.
const VISITS: Partial<Record<Floor, Beat[]>> = { 'school-42': [RING, WAIT, ...REFUSAL, ...REFUSAL, COME_CLOSER] };

/** The visit of a floor, some seconds after its start. */
export function visitAfter(seconds: number, floor: Floor): Visit {
  let left = seconds;
  let reached = { opening: 0, closeness: 0 };
  let refusals = 0;

  for (const { isRinging = false, isRefusal = false, opening, closeness = opening, ...beat } of VISITS[floor] ??
    WELCOME) {
    if (isRefusal) refusals += 1;
    if (left < beat.seconds) {
      const share = left / beat.seconds;
      return {
        isRinging,
        opening: reached.opening + (opening - reached.opening) * easeOut(share),
        closeness: reached.closeness + (closeness - reached.closeness) * easeOut(share),
        refusals,
        jolt: isRefusal ? 1 - share : 0,
        isOver: false,
      };
    }
    left -= beat.seconds;
    reached = { opening, closeness };
  }
  return { isRinging: false, ...reached, refusals, jolt: 0, isOver: true };
}

function easeOut(share: number): number {
  return 1 - (1 - share) * (1 - share);
}
