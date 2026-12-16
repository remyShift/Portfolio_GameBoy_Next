import type { Floor } from './looks';

/** The floors where the character rings. At the last one, the visitor does. */
export type VisitedFloor = Exclude<Floor, 'your-place'>;

/** What happens at a door at some moment after the character came to it. */
export interface Visit {
  isRinging: boolean;
  /** From 0 for a closed door to 1 for one that is wide open. */
  opening: number;
  isOver: boolean;
}

/** A part of a visit, and how far open the door is at its end. */
interface Beat {
  seconds: number;
  opening: number;
  isRinging?: boolean;
}

const RING: Beat = { seconds: 0.7, opening: 0, isRinging: true };
const WAIT: Beat = { seconds: 0.35, opening: 0 };
const WELCOME: Beat[] = [RING, { seconds: 0.8, opening: 1 }];
const REFUSAL: Beat[] = [RING, WAIT, { seconds: 0.5, opening: 0.2 }, { seconds: 0.1, opening: 0 }];
const VISITS: Partial<Record<VisitedFloor, Beat[]>> = { 'school-42': [...REFUSAL, WAIT, WAIT, ...REFUSAL] };

/** The visit of a floor, some seconds after its start. */
export function visitAfter(seconds: number, floor: VisitedFloor): Visit {
  let left = seconds;
  let opening = 0;

  for (const beat of VISITS[floor] ?? WELCOME) {
    if (left < beat.seconds) {
      const share = easeOut(left / beat.seconds);
      return { isRinging: beat.isRinging ?? false, opening: opening + (beat.opening - opening) * share, isOver: false };
    }
    left -= beat.seconds;
    opening = beat.opening;
  }
  return { isRinging: false, opening, isOver: true };
}

function easeOut(share: number): number {
  return 1 - (1 - share) * (1 - share);
}
