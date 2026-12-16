const WORDS_OF_ROBOTS = /(?<!cu)bot|spider|slurp|preview|google-|compatible;|\+http/i;

/** Whether a program is asking, and says so: a search engine, or a social network that looks for the image of a link. */
export function isRobot(userAgent: string | null): boolean {
  // Why: every browser has pretended to be this one since the nineties. A program that sends its own name is no browser.
  if (!userAgent?.startsWith('Mozilla/')) return true;
  return WORDS_OF_ROBOTS.test(userAgent);
}
