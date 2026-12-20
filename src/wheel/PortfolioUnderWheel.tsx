'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Translated } from '@/language/inEveryLanguage';
import { useLanguage, useLocale, useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import { addressOf } from '@/lib/addresses';
import { iconOf } from '@/lib/tabIcons';
import { FIRST_PORTFOLIO, type PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import { useObservable } from '@/scene/useObservable';
import { openingFor, PATIENCE } from './arrival';
import { createDraw, type Draw, isOpen } from './draw';
import { enterInPlace } from './entrance';
import SleepingPortfolio from './SleepingPortfolio';
import { keepTabIcon } from './tabIcon';
import type { WheelWords } from './WheelControls';
import WheelOverlay from './WheelOverlay';

const MILLISECONDS = 1000;

interface PortfolioUnderWheelProps {
  /** The one that the server drew. */
  portfolio: PortfolioOnTheWheel;
  words: Translated<WheelWords>;
  /** Fetches all that a portfolio needs, without starting it. A stable function. */
  fetchPortfolio: (portfolio: PortfolioOnTheWheel) => void;
  /** The page of the portfolio. Its words are in the HTML, and it only starts once the visitor goes in. */
  children: ReactNode;
}

/** The page of a portfolio, with the wheel over it until the visitor goes into this one or another. */
export default function PortfolioUnderWheel({
  portfolio,
  words: translations,
  fetchPortfolio,
  children,
}: PortfolioUnderWheelProps) {
  const [draw] = useState(() => createDraw(portfolio, Math.random));
  const stage = useObservable(draw.stage);
  const words = useWords(translations);
  const given = useObservable(draw.portfolio);
  const locale = useLocale();
  useArrival(draw);
  useAddress(draw, portfolio);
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
        <meta httpEquiv="refresh" content={`0;url=${addressOf(FIRST_PORTFOLIO, locale)}`} />
      </noscript>
      <WheelOverlay draw={draw} words={words} />
      <div inert={stage !== 'arriving' && !isIn}>
        <SleepingPortfolio draw={draw}>{children}</SleepingPortfolio>
      </div>
    </>
  );
}

/** Decides whether the wheel comes at all, and stops waiting for it after a while. */
function useArrival(draw: Draw) {
  useEffect(() => {
    const waited = performance.now() / MILLISECONDS;
    const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (openingFor({ prefersLessMotion, waited }) === 'portfolio') {
      draw.skip();
      return;
    }

    draw.awaitWheel();
    const timer = setTimeout(draw.giveUp, (PATIENCE - waited) * MILLISECONDS);
    return () => clearTimeout(timer);
  }, [draw]);
}

/** Once the visitor is in the portfolio, the address is its own. */
function useAddress(draw: Draw, portfolio: PortfolioOnTheWheel) {
  const { locale } = useLanguage();

  useEffect(() => {
    let isFollowing = true;
    void draw.opening.then((way) => isFollowing && enterInPlace(portfolio, { locale: locale.get(), way }));
    return () => {
      isFollowing = false;
    };
  }, [draw, portfolio, locale]);
}
