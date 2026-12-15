'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { JOURNEY_LENGTH } from './journey';

// Why: three.js and the model come after the text of the page, which never waits for them.
const GameBoyScene = dynamic(() => import('./scene/GameBoyScene'), { ssr: false });

export default function GameBoyStage({ unavailableMessage }: { unavailableMessage: string }) {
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
    <div aria-hidden="true" style={{ height: `calc(${JOURNEY_LENGTH + 1} * 100svh)` }}>
      <div className="sticky top-0 h-svh cursor-grab touch-pan-y touch-pinch-zoom select-none active:cursor-grabbing">
        <GameBoyScene onFailure={giveUp} />
      </div>
    </div>
  );
}
