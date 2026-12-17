'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import { keepsCookies } from '@/lib/browserStorage';
import { iconOf } from '@/lib/tabIcons';
import { FIRST_PORTFOLIO, type Portfolio } from '@/lib/portfolioChoice';
import { linkTo, portfolioLeftIn } from '@/lib/portfolioLinks';
import { useObservable } from '@/scene/useObservable';
import { openingFor, PATIENCE } from './arrival';
import { createDraw, type Draw, isOpen } from './draw';
import { remember, tidyAddress } from './remember';
import SleepingPortfolio from './SleepingPortfolio';
import { keepTabIcon } from './tabIcon';
import type { WheelWords } from './WheelControls';
import WheelOverlay from './WheelOverlay';

const MILLISECONDS = 1000;

interface FirstVisitProps {
  /** The one that the server drew. */
  portfolio: Portfolio;
  words: Translated<WheelWords>;
  /** Fetches all that a portfolio needs, without starting it. A stable function. */
  fetchPortfolio: (portfolio: Portfolio) => void;
  /** The page of the portfolio. Its words are in the HTML, and it only starts once the visitor goes in. */
  children: ReactNode;
}

/** The page of a portfolio, with the wheel over it until the visitor goes into this one or another. */
export default function FirstVisit({ portfolio, words: translations, fetchPortfolio, children }: FirstVisitProps) {
  const [draw] = useState(() => createDraw(portfolio, Math.random));
  const stage = useObservable(draw.stage);
  const words = useWords(translations);
  const given = useObservable(draw.portfolio);
  const search = useFirstSearch();
  useArrival(draw, { portfolio, left: portfolioLeftIn(search) });
  useEffect(() => {
    // Why not before: the wheel has to come first, and they would share the network.
    if (stage !== 'arriving' && stage !== 'waiting') fetchPortfolio(given);
  }, [stage, given, fetchPortfolio]);
  const isIn = isOpen(draw);
  useEffect(() => (isIn ? keepTabIcon(iconOf(portfolio)) : undefined), [isIn, portfolio]);
  // Why not after: the portfolio then has its own.
  useTitle(isIn ? null : words.title);

  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${linkTo(FIRST_PORTFOLIO)}`} />
      </noscript>
      <WheelOverlay draw={draw} words={words} search={search} />
      <div inert={stage !== 'arriving' && !isIn}>
        <SleepingPortfolio draw={draw}>{children}</SleepingPortfolio>
      </div>
    </>
  );
}

/** What the address said when the page opened: it loses it at once. Empty on the server, which draws nothing from it. */
function useFirstSearch(): string {
  const [search] = useState(() => (typeof window === 'undefined' ? '' : window.location.search));
  return search;
}

interface Arrival {
  /** The one under the wheel. */
  portfolio: Portfolio;
  /** The one that the visitor leaves for the wheel. */
  left: Portfolio | undefined;
}

/** Decides whether the wheel comes at all, stops waiting for it after a while, and remembers where the visitor went in. */
function useArrival(draw: Draw, { portfolio, left }: Arrival) {
  useEffect(() => {
    const waited = performance.now() / MILLISECONDS;
    const opening = openingFor({
      canBeRemembered: keepsCookies(),
      isAskedFor: left !== undefined,
      prefersLessMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      waited,
    });

    if (opening === 'first portfolio' && portfolio !== FIRST_PORTFOLIO) {
      window.location.replace(linkTo(FIRST_PORTFOLIO));
      return;
    }
    // Why here: the server has read who leaves what, and the visitor has no use for it in front of the wheel.
    tidyAddress({ left });
    void draw.opening.then(() => {
      tidyAddress({ left, entered: portfolio });
      return remember(portfolio);
    });
    if (opening !== 'wheel') {
      draw.skip();
      return;
    }

    draw.awaitWheel();
    const timer = setTimeout(draw.giveUp, (PATIENCE - waited) * MILLISECONDS);
    return () => clearTimeout(timer);
  }, [draw, portfolio, left]);
}
