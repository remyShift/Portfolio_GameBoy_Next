'use client';

import { type RefObject, useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useObservable } from '@/scene/useObservable';
import { useScrolledTour } from '@/scene/useScrolledTour';
import FridgeControls from './controls/FridgeControls';
import LanguageLink from './controls/LanguageLink';
import ProductSheet from './controls/ProductSheet';
import ScrollInvitation from './controls/ScrollInvitation';
import { LABEL } from './controls/styles';
import { useKeys } from './controls/useKeys';
import TicketInvitation from './controls/TicketInvitation';
import WheelLink from './controls/WheelLink';
import type { ShopWords } from './shopWords';
import { WALK_LENGTH } from './stops';
import TextVersion from './TextVersion';
import Ticket from './Ticket';
import { createTour, type Tour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const ShopScene = dynamic(() => import('./scene/ShopScene'), { ssr: false });

/** What is written in the shop and around it, in one language. */
export interface StageWords {
  title: string;
  /** When the browser cannot draw the shop. */
  unavailable: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  shop: ShopWords;
}

/** The convenience store SHIFT24: the walk from the street to the till, then the ticket that comes over it. */
export default function ShopStage({ words }: { words: Translated<StageWords> }) {
  const { title, unavailable, shop, ...links } = useWords(words);
  useTitle(title);
  const [tour] = useState(createTour);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main>
      <Navigation tour={tour} links={links} isOverTheShop={!isUnavailable} />
      <Title tour={tour} title={title} isOverTheShop={!isUnavailable} />
      <p role="status" className={`mx-auto max-w-xl px-4 pb-6 text-lg ${isUnavailable ? '' : 'hidden noscript:block'}`}>
        {unavailable}
      </p>
      <TextVersion products={shop.products} isShown={isUnavailable} />
      <div className="relative">
        {!isUnavailable && <Shop tour={tour} shop={shop} onFailure={giveUp} />}
        <div className="relative grid justify-items-center px-4 pb-20">
          <Ticket shop={shop} />
        </div>
      </div>
    </main>
  );
}

const GONE = 'invisible opacity-0';
const FADING = 'motion-safe:transition-[opacity,visibility] motion-safe:duration-300';

interface NavigationProps {
  tour: Tour;
  links: Pick<StageWords, 'otherLanguage' | 'wheel'>;
  isOverTheShop: boolean;
}

// Without JavaScript the shop never comes: the words go back to the page.
const NAVIGATION_ON_THE_PAGE = 'mx-auto flex max-w-xl items-center justify-between gap-2 p-4';
const NAVIGATION_OVER_THE_SHOP = `pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-3 *:pointer-events-auto noscript:static noscript:mx-auto noscript:max-w-xl noscript:p-4 [html:has(dialog[open])_&]:opacity-0 ${FADING}`;

/** Leaves the screen to the ticket once it is out. */
function Navigation({ tour, links, isOverTheShop }: NavigationProps) {
  const isTicketOut = useObservable(tour.isTicketOut);
  const overTheShop = `${NAVIGATION_OVER_THE_SHOP} ${isTicketOut ? GONE : ''}`;
  return (
    <nav className={isOverTheShop ? overTheShop : NAVIGATION_ON_THE_PAGE}>
      <WheelLink label={links.wheel} />
      <LanguageLink label={links.otherLanguage} />
    </nav>
  );
}

const TITLE_ON_THE_PAGE = 'font-logo mx-auto max-w-xl px-4 pt-4 pb-8 text-4xl leading-none font-extrabold text-balance';
const TITLE_OVER_THE_SHOP = `pointer-events-none fixed top-18 left-3 z-10 max-w-68 rounded-lg bg-night/85 px-3 py-2 font-logo text-2xl leading-tight font-extrabold text-balance noscript:static noscript:mx-auto noscript:max-w-xl noscript:px-4 noscript:pt-4 noscript:pb-8 noscript:text-4xl ${FADING}`;

/** On a dark label, as everything that says something without being pressed. Over the street, and gone once the visitor goes in. */
function Title({ tour, title, isOverTheShop }: { tour: Tour; title: string; isOverTheShop: boolean }) {
  const isInTheStreet = useObservable(tour.stop) === 'street';
  const overTheShop = `${TITLE_OVER_THE_SHOP} ${isInTheStreet ? '' : 'opacity-0'}`;
  return <h1 className={isOverTheShop ? overTheShop : TITLE_ON_THE_PAGE}>{title}</h1>;
}

interface ShopProps {
  tour: Tour;
  shop: ShopWords;
  onFailure: (reason: unknown) => void;
}

function Shop({ tour, shop, onFailure }: ShopProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  useScrolledTour(tour, { pageRef, stageRef, pageLength: WALK_LENGTH });
  useKeys(tour);
  useMotionPreference(tour);
  // Why: a door opened by a finger had no button to give the focus back to.
  const giveTheFocusBack = useCallback(() => openRef.current?.focus({ preventScroll: true }), []);

  return (
    <>
      {/* As high as the screen without the bars of the browser, so that nothing shows under the shop when they go. */}
      <div ref={stageRef} className="sticky top-0 h-lvh overflow-clip noscript:hidden">
        <div aria-hidden="true" className="h-full touch-pan-y select-none">
          <SceneBoundary onFailure={onFailure}>
            <ShopScene tour={tour} words={shop} sheetRef={sheetRef} onFailure={onFailure} />
          </SceneBoundary>
        </div>
        <Controls tour={tour} shop={shop} openRef={openRef} />
        <ProductSheet tour={tour} shop={shop} sheetRef={sheetRef} onClosed={giveTheFocusBack} />
      </div>
      {/* What the page scrolls: the shop stays in view while it goes by, then the ticket comes over it. */}
      <div
        ref={pageRef}
        aria-hidden="true"
        className="pointer-events-none -mt-[100lvh] noscript:hidden"
        style={{ height: `calc(${WALK_LENGTH} * 100svh + 100lvh)` }}
      />
    </>
  );
}

interface ControlsProps {
  tour: Tour;
  shop: ShopWords;
  /** Gets the focus back when a door is shut. */
  openRef: RefObject<HTMLButtonElement | null>;
}

/** At the bottom of the shop. As high as what the browser shows: its bars do not cover them. */
function Controls({ tour, shop, openRef }: ControlsProps) {
  const isTicketOut = useObservable(tour.isTicketOut);
  const isADoorOpen = useObservable(tour.productOut) !== null;
  const { controls } = shop;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 flex h-dvh flex-wrap content-end justify-center gap-2.5 px-4 pb-[max(1.375rem,env(safe-area-inset-bottom))] ${FADING} ${isTicketOut ? GONE : ''} ${isADoorOpen ? 'opacity-0' : ''}`}
    >
      <ScrollInvitation tour={tour} text={controls.scroll} />
      <TicketInvitation tour={tour} text={controls.ticket} />
      <FridgeControls tour={tour} shop={shop} buttonRef={openRef} />
      <button type="button" onClick={tour.goToTicket} className={`${LABEL} pointer-events-auto cursor-pointer`}>
        {controls.career}
      </button>
    </div>
  );
}
