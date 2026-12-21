'use client';

import { type ComponentProps, type CSSProperties, type KeyboardEvent, type RefObject, useEffect, useRef } from 'react';
import { type PortfolioOnTheWheel, ON_THE_WHEEL } from '@/lib/portfolioChoice';
import { useObservable } from '@/scene/useObservable';
import type { Draw } from './draw';
import PlayingCard from './PlayingCard';
import { PRESS } from './spin';
import styles from './wheel.module.css';

export interface WheelWords {
  /** Of the tab. */
  title: string;
  explanation: string;
  /** Under the hand that shows the gesture. */
  hint: string;
  spin: string;
  spinAgain: string;
  /** Back to the still wheel. */
  startOver: string;
  /** Before the name of the one that the wheel gives, for who listens to the page. */
  drawn: string;
  enter: string;
  cheat: string;
  choose: string;
  backToTheDraw: string;
  /** The name of the other language, in that language. */
  otherLanguage: string;
  names: Record<PortfolioOnTheWheel, string>;
}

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
  const name = words.names[useObservable(draw.portfolio)];

  return (
    <>
      <span className={styles.spoken}>{words.drawn} </span>
      <span className={styles.drawnName} style={{ '--letters': name.length } as CSSProperties}>
        {name}
      </span>
    </>
  );
}

function StillWheel({ draw, words }: WheelControlsProps) {
  const isHeld = useObservable(draw.isHeld);

  return (
    <>
      <p aria-hidden="true" data-held={isHeld} className={styles.invitation}>
        {words.hint}
      </p>
      <LaunchButton draw={draw} label={words.spin} />
      <CheatCard draw={draw} words={words} />
    </>
  );
}

function StoppedWheel({ draw, words }: WheelControlsProps) {
  return (
    <>
      <button type="button" className={styles.chip} onClick={draw.enter}>
        <span>{words.enter}</span>
      </button>
      <LaunchButton draw={draw} label={words.spinAgain} />
      <PlayingCard label={words.startOver} corner="again" className={styles.onTheLeft} onClick={draw.startOver} />
      <CheatCard draw={draw} words={words} />
    </>
  );
}

/** An ace, half out of a sleeve. */
function CheatCard({ draw, words }: WheelControlsProps) {
  return <PlayingCard label={words.cheat} rank="A" corner="spade" className={styles.ace} onClick={draw.openChoice} />;
}

/** For who cannot throw the wheel: it only shows when the keyboard reaches it. */
function LaunchButton({ draw, label }: { draw: Draw; label: string }) {
  return (
    <button type="button" className={styles.forKeyboard} onClick={() => draw.launch(PRESS)}>
      {label}
    </button>
  );
}

const CORNERS: Record<PortfolioOnTheWheel, Pick<ComponentProps<typeof PlayingCard>, 'rank' | 'corner'>> = {
  gameboy: { rank: 'K', corner: 'diamond' },
  'door-to-door': { rank: 'Q', corner: 'heart' },
  sneakers: { rank: 'J', corner: 'club' },
  shift24: { rank: '10', corner: 'spade' },
};

function Choice({ draw, words }: WheelControlsProps) {
  return (
    <>
      <div className={styles.cards}>
        {ON_THE_WHEEL.map((portfolio) => (
          <PlayingCard
            key={portfolio}
            label={words.names[portfolio]}
            {...CORNERS[portfolio]}
            onClick={() => draw.choose(portfolio)}
          />
        ))}
      </div>
      <JokerCard draw={draw} words={words} />
    </>
  );
}

/** The way back to the draw: a card apart from the others, after them for the keyboard. */
function JokerCard({ draw, words }: WheelControlsProps) {
  return (
    <PlayingCard
      label={words.backToTheDraw}
      rank="Joker"
      corner="back"
      className={styles.joker}
      onClick={draw.closeChoice}
    />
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
