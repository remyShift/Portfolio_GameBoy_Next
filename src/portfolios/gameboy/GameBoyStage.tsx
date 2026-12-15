'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import GameBoyControls, { type ControlLabels } from './controls/GameBoyControls';
import { createGameBoy } from './gameBoy';
import { JOURNEY_LENGTH } from './journey';

// Why: three.js and the model come after the text of the page, which never waits for them.
const GameBoyScene = dynamic(() => import('./scene/GameBoyScene'), { ssr: false });

interface GameBoyStageProps {
  unavailableMessage: string;
  controlLabels: ControlLabels;
}

export default function GameBoyStage({ unavailableMessage, controlLabels }: GameBoyStageProps) {
  const [gameBoy] = useState(createGameBoy);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const giveUp = useCallback((reason: unknown) => {
    console.error(reason);
    setIsUnavailable(true);
  }, []);

  if (isUnavailable) {
    return (
      <div className="flex h-svh items-center justify-center">
        <p role="status" className="max-w-prose px-6 text-center text-sm leading-relaxed">
          {unavailableMessage}
        </p>
      </div>
    );
  }

  return (
    <div style={{ height: `calc(${JOURNEY_LENGTH + 1} * 100svh)` }}>
      <div className="sticky top-0 h-svh touch-pan-y touch-pinch-zoom select-none">
        <div aria-hidden="true" className="h-full cursor-grab active:cursor-grabbing">
          <GameBoyScene gameBoy={gameBoy} onFailure={giveUp} />
        </div>
        <GameBoyControls gameBoy={gameBoy} labels={controlLabels} />
      </div>
    </div>
  );
}
