'use client';

import { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useObservable } from '@/scene/useObservable';
import { useScrolledTour } from '@/scene/useScrolledTour';
import BoxSheet from './controls/BoxSheet';
import EmptyBoxCard from './controls/EmptyBoxCard';
import GaugeCard from './controls/GaugeCard';
import LanguageLink from './controls/LanguageLink';
import OpenBox from './controls/OpenBox';
import StopPile from './controls/StopPile';
import { BUTTON } from './controls/styles';
import { useCovered } from './controls/useCovering';
import { useKeys } from './controls/useKeys';
import WheelLink from './controls/WheelLink';
import type { PileWords } from './pileWords';
import { PAGE_LENGTH } from './stops';
import TextVersion from './TextVersion';
import { createTour, type Tour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const PileScene = dynamic(() => import('./scene/PileScene'), { ssr: false });

/** What is written around the pile and on it, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  /** When the browser cannot draw the pile. */
  unavailable: string;
  pile: PileWords;
}

// Without JavaScript the pile never comes: the words go back to the page.
const NAVIGATION_ON_THE_PAGE = 'mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 px-4 py-4';
// Why it goes while a box is open: the sheet of the box covers it, and a tap there puts the box back.
const NAVIGATION_OVER_THE_PILE = `pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-3 *:pointer-events-auto noscript:static noscript:mx-auto noscript:max-w-xl noscript:px-4 noscript:py-4 motion-safe:transition-opacity motion-safe:duration-300 [html:has(dialog[open])_&]:opacity-0`;

/** The pile of sneaker boxes, and what it tells in plain text for those who cannot see it. */
export default function PileStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, unavailable, pile } = useWords(words);
  useTitle(title);
  const [tour] = useState(createTour);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main data-pile={isUnavailable ? undefined : ''}>
      <nav className={isUnavailable ? NAVIGATION_ON_THE_PAGE : NAVIGATION_OVER_THE_PILE}>
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <Title tour={tour} title={title} isOverThePile={!isUnavailable} />
      <p role="status" className={`mx-auto max-w-xl px-4 pb-6 text-lg ${isUnavailable ? '' : 'hidden noscript:block'}`}>
        {unavailable}
      </p>
      <TextVersion pile={pile} isShown={isUnavailable} />
      {!isUnavailable && <Pile tour={tour} pile={pile} onFailure={giveUp} />}
    </main>
  );
}

const TITLE_ON_THE_PAGE =
  'mx-auto max-w-xl px-4 pb-6 font-figure text-[2.5rem] leading-none tracking-tight text-balance';
const TITLE_OVER_THE_PILE =
  'pointer-events-none fixed inset-x-4 top-20 z-10 font-figure text-[clamp(2rem,8.6vw,4rem)] leading-none tracking-tight text-balance motion-safe:transition-[opacity,translate] motion-safe:duration-500 lying:top-1/2 lying:right-[8vw] lying:left-auto lying:w-[38vw] lying:text-[clamp(2rem,3.6vw,3.25rem)] lying:-translate-y-1/2 noscript:static noscript:mx-auto noscript:max-w-xl noscript:px-4 noscript:pb-6 noscript:text-[2.5rem] noscript:translate-y-0';
const OUT_OF_VIEW = 'opacity-0 motion-safe:-translate-y-6 motion-safe:lying:-translate-y-[60%]';

/** Over the pile at its top, and gone once the visit goes down. */
function Title({ tour, title, isOverThePile }: { tour: Tour; title: string; isOverThePile: boolean }) {
  const isAtTheTop = useObservable(tour.stop) === 'top';
  if (!isOverThePile) return <h1 className={TITLE_ON_THE_PAGE}>{title}</h1>;
  return <h1 className={`${TITLE_OVER_THE_PILE} ${isAtTheTop ? '' : OUT_OF_VIEW}`}>{title}</h1>;
}

interface PileProps {
  tour: Tour;
  pile: PileWords;
  onFailure: (reason: unknown) => void;
}

function Pile({ tour, pile, onFailure }: PileProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  useScrolledTour(tour, { pageRef, stageRef, pageLength: PAGE_LENGTH });
  useKeys(tour);
  useMotionPreference(tour);
  const { covered, cover } = useCovered();
  // Why: a box opened by a finger had no button to give the focus back to.
  const giveTheFocusBack = useCallback(() => openRef.current?.focus({ preventScroll: true }), []);

  return (
    <div ref={pageRef} className="noscript:hidden" style={{ height: `calc(${PAGE_LENGTH} * 100svh + 100lvh)` }}>
      {/* As high as the screen without the bars of the browser, so that nothing shows under the pile when they go. */}
      <div ref={stageRef} className="sticky top-0 h-lvh overflow-clip">
        <div aria-hidden="true" className="h-full touch-pan-y select-none">
          <SceneBoundary onFailure={onFailure}>
            <PileScene tour={tour} pile={pile} sheetRef={sheetRef} covered={covered} onFailure={onFailure} />
          </SceneBoundary>
        </div>
        {/* As high as what the browser shows: its bars do not cover what is at the bottom. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-dvh *:pointer-events-auto">
          <StopPile tour={tour} pile={pile} />
          <GoDown tour={tour} label={pile.controls.goDown} />
          <OpenBox tour={tour} pile={pile} buttonRef={openRef} />
          <GaugeCard tour={tour} pile={pile} onCover={cover.gauge} />
          <EmptyBoxCard tour={tour} pile={pile} onCover={cover.emptyBox} />
        </div>
        <BoxSheet tour={tour} pile={pile} sheetRef={sheetRef} onCover={cover.story} onClosed={giveTheFocusBack} />
      </div>
    </div>
  );
}

/** Says what to do at the top, and does it. */
function GoDown({ tour, label }: { tour: Tour; label: string }) {
  const isAtTheTop = useObservable(tour.stop) === 'top';

  return (
    <button
      type="button"
      onClick={tour.goDown}
      inert={!isAtTheTop}
      className={`${BUTTON} bg-ink text-paper lying:right-[8vw] lying:left-auto lying:translate-x-0 absolute bottom-[max(1.125rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 motion-safe:transition-opacity motion-safe:duration-300 ${isAtTheTop ? '' : 'opacity-0'}`}
    >
      {label}
    </button>
  );
}
