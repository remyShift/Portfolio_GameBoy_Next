'use client';

import { type CSSProperties, useCallback } from 'react';
import { useLanguage } from '@/language/useLanguage';
import SceneBoundary from '@/scene/SceneBoundary';
import { useObservable } from '@/scene/useObservable';
import { PATIENCE } from './arrival';
import { canChangeLanguage, type Draw, isOpen } from './draw';
import { enterAnotherPage } from './entrance';
import { shrikhand } from './fonts';
// Why: a scene usually comes after the words of its page. Here it is the page, and nothing else has to show first.
import WheelScene, { WHEEL_MODEL } from './scene/WheelScene';
import OtherLanguage from './OtherLanguage';
import ThrowHint from './ThrowHint';
import { ARRIVAL } from './turning';
import { FADE_MILLISECONDS, useFade } from './useFade';
import WheelControls, { type WheelWords } from './WheelControls';
import styles from './wheel.module.css';

interface WheelOverlayProps {
  draw: Draw;
  words: WheelWords;
}

/** The wheel, over the whole page, and what the visitor can do with it. */
export default function WheelOverlay({ draw, words }: WheelOverlayProps) {
  const stage = useObservable(draw.stage);
  const { isGone } = useFade({ isOver: stage === 'over' });
  if (isGone) return null;

  return (
    <div
      data-stage={stage}
      data-open={isOpen(draw)}
      className={`${shrikhand.variable} ${styles.overlay}`}
      style={
        {
          '--patience': `${PATIENCE}s`,
          '--fade': `${FADE_MILLISECONDS}ms`,
          '--arrival': `${ARRIVAL.seconds}s`,
        } as CSSProperties
      }
    >
      <div aria-hidden="true" className={styles.scene}>
        <WheelPicture draw={draw} />
      </div>
      {stage === 'still' && <ThrowHint draw={draw} />}
      <WheelControls draw={draw} words={words} />
      {canChangeLanguage(draw) && <OtherLanguage label={words.otherLanguage} />}
    </div>
  );
}

/** The wheel itself, as soon as the page knows that it can come. Without it, the portfolio opens. */
function WheelPicture({ draw }: Pick<WheelOverlayProps, 'draw'>) {
  const isExpected = useObservable(draw.isWheelExpected);
  const { locale } = useLanguage();
  const goOnWithoutIt = useCallback(
    (reason: unknown) => {
      console.error(reason);
      draw.skip();
    },
    [draw],
  );
  const leave = useCallback(
    (view: string) => enterAnotherPage(draw.portfolio.get(), { locale: locale.get(), view }),
    [draw, locale],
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
        {isExpected && <WheelScene draw={draw} onLeave={leave} onFailure={goOnWithoutIt} />}
      </SceneBoundary>
    </>
  );
}
