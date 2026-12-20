'use client';

import { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import { createListeners } from '@/scene/listeners';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMotionPreference } from '@/scene/useMotionPreference';
import { useScrolledTour } from '@/scene/useScrolledTour';
import BuildingMenu from './controls/BuildingMenu';
import DoorButtons from './controls/DoorButtons';
import DoorWords from './controls/DoorWords';
import FloorPanel from './controls/FloorPanel';
import Hint from './controls/Hint';
import SpokenTour from './controls/SpokenTour';
import { useKeys } from './controls/useKeys';
import type { FloorsCopy, StageLabels } from './floorCopy';
import { PAGE_LENGTH } from './pageScroll';
import type { DoorZones } from './scene/doorZones';
import TextVersion from './TextVersion';
import { createTour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const TourScene = dynamic(() => import('./scene/TourScene'), { ssr: false });

/** What is written or said around the building and on it, in one language. */
export interface StageWords {
  title: string;
  unavailableMessage: string;
  floors: FloorsCopy;
  labels: StageLabels;
}

const TITLE_ON_THE_PAGE = 'px-4 pt-8 text-center text-3xl text-balance';
// Without JavaScript the building never comes, and the title goes back to the page.
const TITLE_OVER_THE_BUILDING =
  'pointer-events-none fixed top-0 left-0 z-10 pt-3 pr-28 pl-3 text-lg leading-5.5 text-balance lg:pt-4 lg:pl-4 lg:text-3xl lg:leading-9 noscript:static noscript:px-4 noscript:pt-8 noscript:text-center noscript:text-3xl noscript:leading-9';

export default function DoorToDoorStage({ words }: { words: Translated<StageWords> }) {
  const { title, unavailableMessage, floors, labels } = useWords(words);
  useTitle(title);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main className="relative">
      <h1 className={isUnavailable ? TITLE_ON_THE_PAGE : TITLE_OVER_THE_BUILDING}>
        <span className="inline-block bg-white px-2">{title}</span>
      </h1>
      <p role="status" className={`px-6 pt-6 text-center text-xl ${isUnavailable ? '' : 'hidden noscript:block'}`}>
        {unavailableMessage}
      </p>
      <TextVersion floors={floors} otherLanguage={labels.otherLanguage} isShown={isUnavailable} />
      {!isUnavailable && <Building floors={floors} labels={labels} onFailure={giveUp} />}
    </main>
  );
}

interface BuildingProps extends Pick<StageWords, 'floors' | 'labels'> {
  onFailure: (reason: unknown) => void;
}

function Building({ floors, labels, onFailure }: BuildingProps) {
  const [tour] = useState(createTour);
  const [doorZones] = useState(() => createListeners<DoorZones>());
  const pageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useScrolledTour(tour, { pageRef, stageRef, pageLength: PAGE_LENGTH });
  useKeys(tour);
  useMotionPreference(tour);

  return (
    <div ref={pageRef} className="noscript:hidden" style={{ height: `calc(${PAGE_LENGTH} * 100svh + 100lvh)` }}>
      {/* As high as the screen without the bars of the browser, so that nothing shows under the building when they go. */}
      <div ref={stageRef} className="sticky top-0 h-lvh overflow-clip">
        <div aria-hidden="true" className="h-full">
          <SceneBoundary onFailure={onFailure}>
            <TourScene
              tour={tour}
              floors={floors}
              refusal={labels.refusal}
              onDoorsMove={doorZones.tell}
              onFailure={onFailure}
            />
          </SceneBoundary>
        </div>
        <SpokenTour tour={tour} floors={floors} />
        <BuildingMenu tour={tour} floors={floors} labels={labels} />
        <div className="pointer-events-none absolute inset-0">
          <DoorButtons tour={tour} floors={floors} closeLabel={labels.closeDoor} doorZones={doorZones} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-dvh flex-col justify-end gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] portrait:items-center landscape:items-end">
          <Hint tour={tour} text={labels.hint} />
          <DoorWords tour={tour} floors={floors} labels={labels} />
          <FloorPanel tour={tour} floors={floors} labels={labels} />
        </div>
      </div>
    </div>
  );
}
