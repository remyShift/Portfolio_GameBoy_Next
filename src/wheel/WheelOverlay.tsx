'use client';

import { type CSSProperties, useCallback } from 'react';
import SceneBoundary from '@/scene/SceneBoundary';
import { useObservable } from '@/scene/useObservable';
import { PATIENCE } from './arrival';
import { type Draw, isOpen } from './draw';
import { shrikhand } from './fonts';
import { leaveFor } from './handover';
// Why: a scene usually comes after the words of its page. Here it is the page, and nothing else has to show first.
import WheelScene, { WHEEL_MODEL } from './scene/WheelScene';
import OtherLanguage from './OtherLanguage';
import type { Stage } from './stages';
import ThrowHint from './ThrowHint';
import { FADE_MILLISECONDS, useFade } from './useFade';
import WheelControls, { type WheelWords } from './WheelControls';
import styles from './wheel.module.css';

interface WheelOverlayProps {
  draw: Draw;
  words: WheelWords;
  /** What the address said when the page opened. */
  search: string;
}

/** The wheel, over the whole page, and what the visitor can do with it. */
export default function WheelOverlay({ draw, words, search }: WheelOverlayProps) {
  const stage = useObservable(draw.stage);
  const { isGone } = useFade({ isOver: stage === 'over' });
  if (isGone) return null;

  return (
    <div
      data-stage={stage}
      data-open={isOpen(draw)}
      className={`${shrikhand.variable} ${styles.overlay}`}
      style={{ '--patience': `${PATIENCE}s`, '--fade': `${FADE_MILLISECONDS}ms` } as CSSProperties}
    >
      <div aria-hidden="true" className={styles.scene}>
        <WheelPicture draw={draw} />
      </div>
      {stage === 'still' && <ThrowHint draw={draw} />}
      <WheelControls draw={draw} words={words} />
      {canChangeLanguageAt(stage) && <OtherLanguage label={words.otherLanguage} search={search} />}
    </div>
  );
}

/** For as long as the wheel can be seen and the visitor is not on their way into a portfolio. */
function canChangeLanguageAt(stage: Stage): boolean {
  return ['still', 'spinning', 'stopped', 'choosing'].includes(stage);
}

/** The wheel itself, as soon as the page knows that it can come. Without it, the portfolio opens. */
function WheelPicture({ draw }: Pick<WheelOverlayProps, 'draw'>) {
  const isExpected = useObservable(draw.isWheelExpected);
  const goOnWithoutIt = useCallback(
    (reason: unknown) => {
      console.error(reason);
      draw.skip();
    },
    [draw],
  );
  const leave = useCallback((view: string) => leaveFor(draw.portfolio.get(), view), [draw]);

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
        {isExpected && <WheelScene draw={draw} onLeave={leave} onFailure={goOnWithoutIt} />}
      </SceneBoundary>
    </>
  );
}
