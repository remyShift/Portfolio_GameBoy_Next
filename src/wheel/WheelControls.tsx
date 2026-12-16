'use client';

import { type KeyboardEvent, type RefObject, useEffect, useRef } from 'react';
import { type Portfolio, PORTFOLIOS } from '@/lib/portfolioChoice';
import { useObservable } from '@/scene/useObservable';
import type { Draw } from './draw';
import styles from './wheel.module.css';

export interface WheelWords {
  explanation: string;
  spin: string;
  spinAgain: string;
  /** Before the name of the one that the wheel gives, for who listens to the page. */
  drawn: string;
  enter: string;
  cheat: string;
  choose: string;
  backToTheDraw: string;
  names: Record<Portfolio, string>;
}

const A_PRESS = { direction: 1, isThrown: false } as const;

interface WheelControlsProps {
  draw: Draw;
  words: WheelWords;
}

/** What the visitor can do, under the wheel. Everything that a finger does on it can be done here from the keyboard. */
export default function WheelControls({ draw, words }: WheelControlsProps) {
  const stage = useObservable(draw.stage);
  const { controlsRef, followFocus } = useFocusAfterPress(draw);
  const closeWithEscape = ({ key }: KeyboardEvent) => {
    if (key !== 'Escape') return;
    followFocus();
    draw.closeChoice();
  };

  return (
    <div ref={controlsRef} className={styles.controls} onClickCapture={followFocus} onKeyDown={closeWithEscape}>
      <p className={styles.spoken}>{words.explanation}</p>
      {/* Why always there: a screen reader only tells what changes in a place that it already knows. */}
      <p role="status" className={styles.title}>
        {stage === 'stopped' && <Result draw={draw} words={words} />}
        {stage === 'choosing' && words.choose}
      </p>
      {stage === 'still' && <StillWheel draw={draw} words={words} />}
      {stage === 'stopped' && <StoppedWheel draw={draw} words={words} />}
      {stage === 'choosing' && <Choice draw={draw} words={words} />}
    </div>
  );
}

function Result({ draw, words }: WheelControlsProps) {
  return (
    <>
      <span className={styles.spoken}>{words.drawn} </span>
      {words.names[useObservable(draw.portfolio)]}
    </>
  );
}

function StillWheel({ draw, words }: WheelControlsProps) {
  return (
    <>
      <button type="button" className={styles.main} onClick={() => draw.launch(A_PRESS)}>
        {words.spin}
      </button>
      <button type="button" className={styles.other} onClick={draw.openChoice}>
        {words.cheat}
      </button>
    </>
  );
}

function StoppedWheel({ draw, words }: WheelControlsProps) {
  return (
    <>
      <button type="button" className={styles.main} onClick={draw.enter}>
        {words.enter}
      </button>
      <div className={styles.row}>
        <button type="button" className={styles.other} onClick={() => draw.launch(A_PRESS)}>
          {words.spinAgain}
        </button>
        <button type="button" className={styles.other} onClick={draw.openChoice}>
          {words.cheat}
        </button>
      </div>
    </>
  );
}

function Choice({ draw, words }: WheelControlsProps) {
  return (
    <>
      <div className={styles.row}>
        {PORTFOLIOS.map((portfolio) => (
          <button type="button" key={portfolio} className={styles.main} onClick={() => draw.choose(portfolio)}>
            {words.names[portfolio]}
          </button>
        ))}
      </div>
      <button type="button" className={styles.other} onClick={draw.closeChoice}>
        {words.backToTheDraw}
      </button>
    </>
  );
}

interface FollowedFocus {
  controlsRef: RefObject<HTMLDivElement | null>;
  followFocus: () => void;
}

/**
 * The button that was pressed is gone at the next stage: the first one there takes the focus. Not after a finger on the
 * wheel, which has no focus to lose, and Safari would draw a ring around the button.
 */
function useFocusAfterPress(draw: Draw): FollowedFocus {
  const controlsRef = useRef<HTMLDivElement>(null);
  const isFocusLostRef = useRef(false);
  const stage = useObservable(draw.stage);

  useEffect(() => {
    const button = controlsRef.current?.querySelector('button');
    if (!isFocusLostRef.current || !button) return;
    button.focus({ preventScroll: true });
    isFocusLostRef.current = false;
  }, [stage]);

  const followFocus = () => {
    isFocusLostRef.current = true;
  };
  return { controlsRef, followFocus };
}
