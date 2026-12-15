export type Framing = 'closed' | 'threeQuarter' | 'play' | 'screen';

/** Where the console is between two framings: `travel` goes from 0 to 1, and both are the same at a stop. */
export interface Pose {
  from: Framing;
  to: Framing;
  travel: number;
}

interface Stop {
  framing: Framing;
  start: number;
  end: number;
}

// In screens scrolled. A stop lasts long enough to land on it without aiming, and longest where one plays.
const ARRIVAL: Stop = { framing: 'closed', start: 0, end: 0.2 };
const PLAY_STOP: Stop = { framing: 'play', start: 2.6, end: 3.6 };
const LAST_STOP: Stop = { framing: 'screen', start: 4.6, end: 5 };
const STOPS: Stop[] = [ARRIVAL, { framing: 'threeQuarter', start: 1.2, end: 1.6 }, PLAY_STOP, LAST_STOP];

export const JOURNEY_LENGTH = LAST_STOP.end;
// Why: a browser rounds the scroll to a pixel, which could fall just short of the stop.
const SAFELY_IN_THE_STOP = 0.1;

export function poseAt(scrolled: number): Pose {
  const left = STOPS.findLast(({ start }) => start <= scrolled) ?? ARRIVAL;
  const reached = STOPS.find(({ end }) => scrolled <= end) ?? LAST_STOP;
  if (left === reached) return { from: left.framing, to: left.framing, travel: 0 };

  return { from: left.framing, to: reached.framing, travel: (scrolled - left.end) / (reached.start - left.end) };
}

/** Whether the console stands still to be played, with the keyboard too. Anywhere else, the arrows scroll the page and turn the console. */
export function canPlayAt(scrolled: number): boolean {
  const { from, to } = poseAt(scrolled);
  return from === 'play' && to === 'play';
}

/** Whether the cartridges float around the console, in reach: they come once it is open, and leave when its screen fills the view. */
export function canReachCartridgesAt(scrolled: number): boolean {
  const { from, to } = poseAt(scrolled);
  return from !== 'closed' && to !== 'screen';
}

/** The scroll from which to play a cartridge: the same when the visitor can already play. */
export function scrollToPlayFrom(scrolled: number): number {
  return canPlayAt(scrolled) ? scrolled : PLAY_STOP.start + SAFELY_IN_THE_STOP;
}

/** Whether to tell the visitor that the page goes on: from then on, they have scrolled through a whole view. */
export function shouldInviteToScrollAt(scrolled: number): boolean {
  const { to } = poseAt(scrolled);
  return to === 'closed' || to === 'threeQuarter';
}

/** Whether the lid is open, even a little: nothing is drawn on a screen that nobody sees. */
export function canSeeScreenAt(scrolled: number): boolean {
  return poseAt(scrolled).to !== 'closed';
}

/** The scroll to show instead of this one when the console must not travel between two stops. */
export function closestStopTo(scrolled: number): number {
  const distanceTo = (stop: Stop) => Math.abs(within(stop, scrolled) - scrolled);
  const closest = STOPS.reduce((best, stop) => (distanceTo(stop) < distanceTo(best) ? stop : best));
  return within(closest, scrolled);
}

function within({ start, end }: Stop, scrolled: number): number {
  return Math.min(Math.max(scrolled, start), end);
}

/** A value that each framing sets, blended while the console travels: it leaves and arrives slowly. */
export function blendAt({ from, to, travel }: Pose, values: Record<Framing, number>): number {
  return values[from] + (values[to] - values[from]) * easeInOut(travel);
}

function easeInOut(travel: number): number {
  const covered = travel * travel;
  const remaining = (1 - travel) * (1 - travel);
  return covered / (covered + remaining);
}
