'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { FIRST_PORTFOLIO, type Portfolio, PORTFOLIO_KEY } from '@/lib/portfolioChoice';
import { followKeys } from '@/scene/followKeys';
import { useObservable } from '@/scene/useObservable';
import { openingFor, PATIENCE } from './arrival';
import { createDraw, type Draw, isOpen } from './draw';
import { canSkipWith } from './skipKeys';
import SleepingPortfolio from './SleepingPortfolio';
import WheelOverlay, { type WheelWords } from './WheelOverlay';
import styles from './wheel.module.css';

const MILLISECONDS = 1000;

export interface FirstVisitWords extends WheelWords {
  /** Said once the portfolio is there. */
  drawn: string;
}

interface FirstVisitProps {
  /** The one that the server drew. */
  portfolio: Portfolio;
  words: FirstVisitWords;
  /** Fetches all that the portfolio needs, without starting it. A stable function. */
  fetchPortfolio: () => void;
  /** The page of the portfolio. Its words are in the HTML, and it only starts once the wheel has stopped. */
  children: ReactNode;
}

/** The page of a portfolio, with the wheel over it while it loads. */
export default function FirstVisit({ portfolio, words, fetchPortfolio, children }: FirstVisitProps) {
  const [draw] = useState(createDraw);
  const stage = useObservable(draw.stage);
  useArrival(draw, portfolio);
  useSkipKeys(draw);
  useEffect(() => {
    // Why not before: the wheel has to come first, and they would share the network.
    if (stage === 'spinning' || stage === 'over') fetchPortfolio();
  }, [stage, fetchPortfolio]);

  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=${linkTo(FIRST_PORTFOLIO)}`} />
      </noscript>
      <WheelOverlay draw={draw} portfolio={portfolio} words={words} link={linkTo(portfolio)} />
      <p role="status" className={styles.spoken}>
        {isOpen(stage) && words.drawn}
      </p>
      <div inert={stage === 'waiting' || stage === 'spinning'}>
        <SleepingPortfolio draw={draw}>{children}</SleepingPortfolio>
      </div>
    </>
  );
}

/** Why a link and not the bare address: without cookies, that one would draw again. */
function linkTo(portfolio: Portfolio): string {
  return `?${PORTFOLIO_KEY}=${portfolio}`;
}

/** Decides whether the wheel turns at all, and stops waiting for it after a while. */
function useArrival(draw: Draw, portfolio: Portfolio) {
  useEffect(() => {
    const waited = performance.now() / MILLISECONDS;
    const opening = openingFor({
      canBeRemembered: document.cookie.includes(`${PORTFOLIO_KEY}=`),
      prefersLessMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      waited,
    });

    if (opening === 'first portfolio' && portfolio !== FIRST_PORTFOLIO) {
      window.location.replace(linkTo(FIRST_PORTFOLIO));
      return;
    }
    if (opening !== 'wheel') {
      draw.skip();
      return;
    }

    draw.awaitWheel();
    const timer = setTimeout(draw.giveUp, (PATIENCE - waited) * MILLISECONDS);
    return () => clearTimeout(timer);
  }, [draw, portfolio]);
}

function useSkipKeys(draw: Draw) {
  const isOver = useObservable(draw.stage) === 'over';

  useEffect(() => {
    if (isOver) return;
    return followKeys({ isUsed: canSkipWith, onPress: draw.skip, onRelease: () => undefined });
  }, [draw, isOver]);
}
