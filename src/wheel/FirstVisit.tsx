'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { keepsCookies } from '@/lib/browserStorage';
import { FIRST_PORTFOLIO, type Portfolio } from '@/lib/portfolioChoice';
import { isWheelAskedFor, linkTo } from '@/lib/portfolioLinks';
import { useObservable } from '@/scene/useObservable';
import { openingFor, PATIENCE } from './arrival';
import { createDraw, type Draw, isOpen } from './draw';
import { remember } from './remember';
import SleepingPortfolio from './SleepingPortfolio';
import { keepInTab, type Tab } from './tab';
import type { WheelWords } from './WheelControls';
import WheelOverlay from './WheelOverlay';

const MILLISECONDS = 1000;

interface FirstVisitProps {
  /** The one that the server drew. */
  portfolio: Portfolio;
  words: WheelWords;
  /** What its tab shows once the visitor is in. Until then, it is the one of the wheel. */
  tab: Tab;
  /** Fetches all that a portfolio needs, without starting it. A stable function. */
  fetchPortfolio: (portfolio: Portfolio) => void;
  /** The page of the portfolio. Its words are in the HTML, and it only starts once the visitor goes in. */
  children: ReactNode;
}

/** The page of a portfolio, with the wheel over it until the visitor goes into this one or another. */
export default function FirstVisit({ portfolio, words, tab, fetchPortfolio, children }: FirstVisitProps) {
  const [draw] = useState(() => createDraw(portfolio, Math.random));
  const stage = useObservable(draw.stage);
  const given = useObservable(draw.portfolio);
  useArrival(draw, portfolio);
  useEffect(() => {
    // Why not before: the wheel has to come first, and they would share the network.
    if (stage !== 'arriving' && stage !== 'waiting') fetchPortfolio(given);
  }, [stage, given, fetchPortfolio]);
  const isIn = isOpen(draw);
  useEffect(() => (isIn ? keepInTab(tab) : undefined), [isIn, tab]);

  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${linkTo(FIRST_PORTFOLIO)}`} />
      </noscript>
      <WheelOverlay draw={draw} words={words} />
      <div inert={stage !== 'arriving' && !isIn}>
        <SleepingPortfolio draw={draw}>{children}</SleepingPortfolio>
      </div>
    </>
  );
}

/** Decides whether the wheel comes at all, stops waiting for it after a while, and remembers where the visitor went in. */
function useArrival(draw: Draw, portfolio: Portfolio) {
  useEffect(() => {
    const waited = performance.now() / MILLISECONDS;
    const opening = openingFor({
      canBeRemembered: keepsCookies(),
      isAskedFor: isWheelAskedFor(window.location.search),
      prefersLessMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      waited,
    });

    if (opening === 'first portfolio' && portfolio !== FIRST_PORTFOLIO) {
      window.location.replace(linkTo(FIRST_PORTFOLIO));
      return;
    }
    void draw.opening.then(() => remember(portfolio));
    if (opening !== 'wheel') {
      draw.skip();
      return;
    }

    draw.awaitWheel();
    const timer = setTimeout(draw.giveUp, (PATIENCE - waited) * MILLISECONDS);
    return () => clearTimeout(timer);
  }, [draw, portfolio]);
}
