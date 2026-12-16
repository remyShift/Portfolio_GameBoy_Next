/** How long a visitor waits for the wheel, in seconds from the request of the page. Then the portfolio opens without it. */
export const PATIENCE = 3;

interface Arrival {
  /** The browser keeps cookies. */
  canBeRemembered: boolean;
  /** The visitor came back to the wheel from a portfolio. */
  isAskedFor: boolean;
  prefersLessMotion: boolean;
  /** Seconds since the visitor asked for the page. */
  waited: number;
}

type Opening = 'wheel' | 'portfolio' | 'first portfolio';

/** What a first visit opens with, once the page can tell. */
export function openingFor({ canBeRemembered, isAskedFor, prefersLessMotion, waited }: Arrival): Opening {
  // Why: every visit would be the first one, with a draw each time the page is reloaded or the language changes.
  if (!canBeRemembered && !isAskedFor) return 'first portfolio';
  return prefersLessMotion || waited > PATIENCE ? 'portfolio' : 'wheel';
}
