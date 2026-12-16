'use client';

import { type CSSProperties, type MouseEvent, useCallback, useEffect, useState } from 'react';
import type { Portfolio } from '@/lib/portfolioChoice';
import SceneBoundary from '@/scene/SceneBoundary';
import { useObservable } from '@/scene/useObservable';
import { PATIENCE } from './arrival';
import type { Draw } from './draw';
// Why: a scene usually comes after the words of its page. Here it is the page, and nothing else has to show first.
import WheelScene, { WHEEL_MODEL } from './scene/WheelScene';
import styles from './wheel.module.css';

export interface WheelWords {
  explanation: string;
  skip: string;
}

interface DrawnWheel {
  draw: Draw;
  portfolio: Portfolio;
}

interface WheelOverlayProps extends DrawnWheel {
  words: WheelWords;
  /** Where a press leads before the page can answer by itself. */
  link: string;
}

const FADE_MILLISECONDS = 200;

/** The wheel, over the whole page. A press anywhere skips it. */
export default function WheelOverlay({ draw, portfolio, words, link }: WheelOverlayProps) {
  const stage = useObservable(draw.stage);
  const isGone = useIsGone(draw);
  if (isGone) return null;

  const skip = (event: MouseEvent) => {
    event.preventDefault();
    draw.skip();
  };

  return (
    <a
      href={link}
      onClick={skip}
      draggable={false}
      data-stage={stage}
      className={styles.overlay}
      style={{ '--patience': `${PATIENCE}s`, '--fade': `${FADE_MILLISECONDS}ms` } as CSSProperties}
    >
      <div aria-hidden="true" className={styles.scene}>
        <WheelPicture draw={draw} portfolio={portfolio} />
      </div>
      <span className={styles.spoken}>{words.explanation}</span>
      <span className={styles.skip}>{words.skip}</span>
    </a>
  );
}

/** The wheel itself, as soon as the page knows that it will turn. The draw goes on without it when it cannot be drawn. */
function WheelPicture({ draw, portfolio }: DrawnWheel) {
  const isWanted = useObservable(draw.stage) !== 'arriving';
  const goOnWithoutIt = useCallback(
    (reason: unknown) => {
      console.error(reason);
      draw.skip();
    },
    [draw],
  );

  return (
    <>
      <link
        rel="preload"
        as="fetch"
        href={WHEEL_MODEL}
        crossOrigin="anonymous"
        media="(prefers-reduced-motion: no-preference)"
      />
      <SceneBoundary onFailure={goOnWithoutIt}>
        {isWanted && <WheelScene portfolio={portfolio} draw={draw} onFailure={goOnWithoutIt} />}
      </SceneBoundary>
    </>
  );
}

/** Leaves the wheel the time to fade. */
function useIsGone(draw: Draw): boolean {
  const isOver = useObservable(draw.stage) === 'over';
  const [isGone, setIsGone] = useState(false);

  useEffect(() => {
    if (!isOver) return;
    const timer = setTimeout(() => setIsGone(true), FADE_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [isOver]);

  return isGone;
}
