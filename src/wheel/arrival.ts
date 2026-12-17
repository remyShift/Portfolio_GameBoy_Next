/** How long a visitor waits for the wheel, in seconds from the request of the page. Then the portfolio opens without it. */
export const PATIENCE = 3;

interface Arrival {
  prefersLessMotion: boolean;
  /** Seconds since the visitor asked for the page. */
  waited: number;
}

/** What the home page opens with, once the page can tell. */
export function openingFor({ prefersLessMotion, waited }: Arrival): 'wheel' | 'portfolio' {
  return prefersLessMotion || waited > PATIENCE ? 'portfolio' : 'wheel';
}
