const WORDS_OF_ROBOTS = /(?<!cu)bot|spider|slurp|preview|google-|compatible;|\+http/i;

interface Sender {
  userAgent: string | null;
  /** What the browser does with the answer, from the header `Sec-Fetch-Dest`. Older ones do not say it. */
  destination: string | null;
}

/** Whether a person is about to see the answer: not a robot that says so, nor a page that asks by itself. */
export function isSomeoneWatching({ userAgent, destination }: Sender): boolean {
  return !isRobot(userAgent) && (destination ?? 'document') === 'document';
}

/** Search engines, and social networks that look for the image of a link. */
function isRobot(userAgent: string | null): boolean {
  // Why: every browser has pretended to be this one since the nineties. A program that sends its own name is no browser.
  if (!userAgent?.startsWith('Mozilla/')) return true;
  return WORDS_OF_ROBOTS.test(userAgent);
}
