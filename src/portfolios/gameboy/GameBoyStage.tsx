'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import SceneBoundary from '@/scene/SceneBoundary';
import { useMusic } from '@/scene/useMusic';
import CartridgeButtons from './controls/CartridgeButtons';
import GameBoyControls, { type ControlLabels } from './controls/GameBoyControls';
import ScrollInvitation from './controls/ScrollInvitation';
import SpokenScreen from './controls/SpokenScreen';
import { useRequests } from './controls/useRequests';
import WheelLink from './controls/WheelLink';
import { createGameBoy } from './gameBoy';
import { JOURNEY_LENGTH } from './journey';
import type { MountainCopy } from './mountain/copy';
import { playCamp } from './music/playCamp';
import TextVersion from './TextVersion';

// Why: three.js and the model come after the text of the page, which never waits for them.
const GameBoyScene = dynamic(() => import('./scene/GameBoyScene'), { ssr: false });

/** What is written or said around the console and on it, in one language. */
export interface StageWords {
  title: string;
  unavailableMessage: string;
  controlLabels: ControlLabels;
  /** The link to the wheel, named alike in every portfolio. */
  wheelLabel: string;
  copy: MountainCopy;
}

export default function GameBoyStage({ words }: { words: Translated<StageWords> }) {
  const { title, unavailableMessage, copy, ...labels } = useWords(words);
  useTitle(title);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  return (
    <main className="relative">
      <h1
        className={`px-6 pt-8 text-center text-base leading-relaxed sm:text-xl ${isUnavailable ? '' : 'absolute inset-x-0 top-0 noscript:static'}`}
      >
        {title}
      </h1>
      <p
        role="status"
        className={`px-6 pt-6 text-center text-xs leading-relaxed ${isUnavailable ? '' : 'hidden noscript:block'}`}
      >
        {unavailableMessage}
      </p>
      <TextVersion copy={copy} isShown={isUnavailable} />
      {!isUnavailable && <Console copy={copy} {...labels} onFailure={giveUp} />}
    </main>
  );
}

interface ConsoleProps extends Pick<StageWords, 'copy' | 'controlLabels' | 'wheelLabel'> {
  onFailure: (reason: unknown) => void;
}

function Console({ copy, controlLabels, wheelLabel, onFailure }: ConsoleProps) {
  const [gameBoy] = useState(() => createGameBoy(copy));
  // The controls are laid over the scene, and the console turns from there too.
  const [stage, setStage] = useState<HTMLElement | null>(null);
  useEffect(() => gameBoy.translate(copy), [gameBoy, copy]);
  useRequests(gameBoy);
  useMusic(gameBoy.music, playCamp);

  return (
    <div className="noscript:hidden" style={{ height: `calc(${JOURNEY_LENGTH + 1} * 100svh)` }}>
      <div
        ref={setStage}
        className="sticky top-0 h-svh touch-pan-y touch-pinch-zoom select-none [&.cursor-grab]:active:cursor-grabbing"
      >
        <div aria-hidden="true" className="h-full">
          <SceneBoundary onFailure={onFailure}>
            {stage && <GameBoyScene gameBoy={gameBoy} stage={stage} onFailure={onFailure} />}
          </SceneBoundary>
        </div>
        <GameBoyControls gameBoy={gameBoy} labels={controlLabels} />
        <CartridgeButtons gameBoy={gameBoy} />
        <SpokenScreen gameBoy={gameBoy} />
        <ScrollInvitation gameBoy={gameBoy} />
        <WheelLink gameBoy={gameBoy} label={wheelLabel} />
      </div>
    </div>
  );
}
