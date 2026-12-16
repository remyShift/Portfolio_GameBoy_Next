/** How long a visitor waits for the wheel, in seconds from the request of the page. Then the portfolio opens without it. */
export const PATIENCE = 4;

interface Arrival {
  /** The browser kept the cookie that came with the page. */
  canBeRemembered: boolean;
  prefersLessMotion: boolean;
  /** Seconds since the visitor asked for the page. */
  waited: number;
}

type Opening = 'wheel' | 'portfolio' | 'first portfolio';

/** What a first visit opens with, once the page can tell. */
export function openingFor({ canBeRemembered, prefersLessMotion, waited }: Arrival): Opening {
  // Why: every visit would be the first one, with a draw each time the page is reloaded or the language changes.
  if (!canBeRemembered) return 'first portfolio';
  return prefersLessMotion || waited > PATIENCE ? 'portfolio' : 'wheel';
}
