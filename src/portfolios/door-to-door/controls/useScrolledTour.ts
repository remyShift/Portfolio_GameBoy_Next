import { type RefObject, useLayoutEffect } from 'react';
import { PAGE_LENGTH } from '../pageScroll';
import type { Tour } from '../tour';

interface ScrolledPage {
  /** As high as the whole climb. */
  pageRef: RefObject<HTMLElement | null>;
  /** Stays in view while the page goes by. */
  stageRef: RefObject<HTMLElement | null>;
}

/** The page takes the character up and down, and goes where the visitor asks to go without scrolling. */
export function useScrolledTour(tour: Tour, { pageRef, stageRef }: ScrolledPage) {
  // Why: before the first image, or a page that opens on a floor would show the first one for an instant.
  useLayoutEffect(() => {
    const [page, stage] = [pageRef.current, stageRef.current];
    if (!page || !stage) return;

    const listening = new AbortController();
    const { signal } = listening;
    const measureScreen = () => (page.offsetHeight - stage.offsetHeight) / PAGE_LENGTH;
    let screen = measureScreen();
    let scrolled = window.scrollY / screen;

    const scrollTo = (screens: number) => window.scrollTo({ top: screens * screen, behavior: 'instant' });
    const follow = () => {
      scrolled = window.scrollY / screen;
      tour.followScroll(scrolled);
    };
    // Why: a phone turned on its side keeps its scroll in pixels, which is another floor on a screen of another height.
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
  }, [tour, pageRef, stageRef]);
}
