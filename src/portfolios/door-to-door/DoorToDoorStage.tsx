'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import SceneBoundary from '@/scene/SceneBoundary';
import FloorPicker from './controls/FloorPicker';
import MoveButtons from './controls/MoveButtons';
import { useKeys } from './controls/useKeys';
import { useMotionPreference } from './controls/useMotionPreference';
import { createTour } from './tour';

// Why: three.js comes after the text of the page, which never waits for it.
const CharacterScene = dynamic(() => import('./scene/CharacterScene'), { ssr: false });

export interface ControlLabels {
  up: string;
  down: string;
  left: string;
  right: string;
  ring: string;
}

interface DoorToDoorStageProps {
  title: string;
  unavailableMessage: string;
  /** From the first door up. */
  floorNames: string[];
  labels: ControlLabels;
}

/** The character alone, to try their looks and their moves before there is a building around them. */
export default function DoorToDoorStage({ title, unavailableMessage, floorNames, labels }: DoorToDoorStageProps) {
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main className="flex h-svh flex-col">
      <h1 className="px-6 pt-6 text-center text-2xl sm:text-3xl">{title}</h1>
      <p role="status" className={isUnavailable ? 'px-6 pt-6 text-center text-xl' : 'hidden noscript:block'}>
        {unavailableMessage}
      </p>
      {!isUnavailable && <Rehearsal floorNames={floorNames} labels={labels} onFailure={giveUp} />}
    </main>
  );
}

interface RehearsalProps extends Pick<DoorToDoorStageProps, 'floorNames' | 'labels'> {
  onFailure: (reason: unknown) => void;
}

function Rehearsal({ floorNames, labels, onFailure }: RehearsalProps) {
  const [tour] = useState(createTour);
  useKeys(tour);
  useMotionPreference(tour);

  return (
    <>
      <div aria-hidden="true" className="min-h-0 flex-1">
        <SceneBoundary onFailure={onFailure}>
          <CharacterScene tour={tour} onFailure={onFailure} />
        </SceneBoundary>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-6 noscript:hidden">
        <FloorPicker tour={tour} floorNames={floorNames} labels={labels} />
        <MoveButtons tour={tour} labels={labels} />
      </div>
    </>
  );
}
