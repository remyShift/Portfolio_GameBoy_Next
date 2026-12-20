import { type RefObject, useLayoutEffect } from 'react';

/** What a scene follows of the scroll of its page, in screens. */
interface ScrolledTour {
  /** The page opens scrolled this far: the scene is already there. */
  startAt: (scrolled: number) => void;
  followScroll: (scrolled: number) => void;
  /** Calls back with how far to scroll the page, for it to be where the visitor wants to go. Returns what stops it. */
  onScrollRequest: (listener: (scrolled: number) => void) => () => void;
}

interface ScrolledPage {
  /** As high as the whole tour. */
  pageRef: RefObject<HTMLElement | null>;
  /** Stays in view while the page goes by. */
  stageRef: RefObject<HTMLElement | null>;
  /** How far the page scrolls, in screens. */
  pageLength: number;
}

/** The page takes the scene along, and goes where the visitor asks to go without scrolling. */
export function useScrolledTour(tour: ScrolledTour, { pageRef, stageRef, pageLength }: ScrolledPage) {
  // Why: before the first image, or a page that opens further down would show its start for an instant.
  useLayoutEffect(() => {
    const [page, stage] = [pageRef.current, stageRef.current];
    if (!page || !stage) return;

    const listening = new AbortController();
    const { signal } = listening;
    const measureScreen = () => (page.offsetHeight - stage.offsetHeight) / pageLength;
    let screen = measureScreen();
    let scrolled = window.scrollY / screen;

    const scrollTo = (screens: number) => window.scrollTo({ top: screens * screen, behavior: 'instant' });
    const follow = () => {
      scrolled = window.scrollY / screen;
      tour.followScroll(scrolled);
    };
    // Why: a phone turned on its side keeps its scroll in pixels, which is another place on a screen of another height.
    const stayThere = () => {
      const measured = measureScreen();
      // Why: the bars of a phone's browser come and go while it scrolls, and scrolling it ourselves would stop it.
      if (measured === screen) return;
      const wasAt = scrolled;
      screen = measured;
      scrollTo(wasAt);
      follow();
    };

    window.addEventListener('scroll', follow, { passive: true, signal });
    window.addEventListener('resize', stayThere, { signal });
    const stopAnswering = tour.onScrollRequest(scrollTo);
    tour.startAt(scrolled);
    return () => {
      listening.abort();
      stopAnswering();
    };
  }, [tour, pageRef, stageRef, pageLength]);
}
