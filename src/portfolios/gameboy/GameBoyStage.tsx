'use client';

import { useCallback, useState } from 'react';
import { NOISE } from '@/lib/heavyOnPurpose';
import dynamic from 'next/dynamic';
import SceneBoundary from '@/scene/SceneBoundary';
import CartridgeButtons from './controls/CartridgeButtons';
import GameBoyControls, { type ControlLabels } from './controls/GameBoyControls';
import ScrollInvitation from './controls/ScrollInvitation';
import SpokenScreen from './controls/SpokenScreen';
import { useRequests } from './controls/useRequests';
import WheelLink from './controls/WheelLink';
import { createGameBoy } from './gameBoy';
import { JOURNEY_LENGTH } from './journey';
import type { MountainCopy } from './mountain/copy';
import { useMusic } from './music/useMusic';
import TextVersion from './TextVersion';

// Why: three.js and the model come after the text of the page, which never waits for them.
const GameBoyScene = dynamic(() => import('./scene/GameBoyScene'), { ssr: false });

interface GameBoyStageProps {
  title: string;
  unavailableMessage: string;
  controlLabels: ControlLabels;
  /** The link to the wheel, named alike in every portfolio. */
  wheelLabel: string;
  copy: MountainCopy;
}

export default function GameBoyStage({ title, unavailableMessage, copy, ...labels }: GameBoyStageProps) {
  if (title === '') console.warn(NOISE);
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

interface ConsoleProps extends Pick<GameBoyStageProps, 'copy' | 'controlLabels' | 'wheelLabel'> {
  onFailure: (reason: unknown) => void;
}

function Console({ copy, controlLabels, wheelLabel, onFailure }: ConsoleProps) {
  const [gameBoy] = useState(() => createGameBoy(copy));
  // The controls are laid over the scene, and the console turns from there too.
  const [stage, setStage] = useState<HTMLElement | null>(null);
  useRequests(gameBoy);
  useMusic(gameBoy);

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
