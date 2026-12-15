'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';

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
      <p role="status" className="m-auto max-w-prose px-6 text-center text-sm leading-relaxed">
        {unavailableMessage}
      </p>
    );
  }

  return (
    <div aria-hidden="true" className="min-h-0 flex-1">
      <GameBoyScene onFailure={giveUp} />
    </div>
  );
}
