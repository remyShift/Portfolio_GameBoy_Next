import { pageAt, type SitePage } from '@/lib/addresses';

let shownPage: SitePage | undefined;

/** The visitor went from the wheel into this portfolio: they no longer look at the page that the server sent. */
export function showInstead(page: SitePage) {
  shownPage = page;
}

/**
 * The visitor went from the wheel to the portfolio under it without opening another page, so the buttons of the browser
 * only change the address. The page is then opened again, for it to show what its address says. Returns what stops.
 */
export function followHistory(openAgain: () => void): () => void {
  shownPage = pageAt(window.location.pathname);
  const listening = new AbortController();
  const { signal } = listening;
  const catchUp = () => {
    if (pageAt(window.location.pathname) !== shownPage) openAgain();
  };

  window.addEventListener('popstate', catchUp, { signal });
  // Why: a browser can also keep the page as it was left, with the camera in the miniature of another portfolio.
  window.addEventListener('pageshow', ({ persisted }) => persisted && catchUp(), { signal });
  return () => listening.abort();
}
