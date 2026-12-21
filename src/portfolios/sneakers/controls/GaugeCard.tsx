import { useObservable } from '@/scene/useObservable';
import { hasStepAfter, hasStepBefore } from '../gaugeCursor';
import type { PileWords, Step } from '../pileWords';
import type { Tour } from '../tour';
import { BUTTON, CARD, CARD_AWAY, CARD_NOTE } from './styles';
import { useCovering } from './useCovering';

interface GaugeCardProps {
  tour: Tour;
  pile: PileWords;
  /** Told the part of the screen that the card covers, for the camera to frame the gauge above it. */
  onCover: (share: number) => void;
}

const ARROW = `${BUTTON} bg-ink text-paper w-14 cursor-pointer px-0 text-2xl disabled:cursor-default disabled:opacity-28`;

/** At the gauge, the step where its cursor stands, and the way to the others. */
export default function GaugeCard({ tour, pile, onCover }: GaugeCardProps) {
  const isThere = useObservable(tour.stop) === 'gauge';
  const measured = useObservable(tour.gauge.step);
  const cardRef = useCovering<HTMLElement>(onCover);
  const step = pile.steps.find(({ id }) => id === measured);
  const { controls } = pile;

  return (
    <section
      ref={cardRef}
      aria-label={controls.career}
      inert={!isThere}
      className={`${CARD} ${isThere ? '' : CARD_AWAY}`}
    >
      {step && (
        <>
          <StepWords step={step} />
          <Ways tour={tour} step={step} controls={controls} />
        </>
      )}
    </section>
  );
}

interface WaysProps {
  tour: Tour;
  step: Step;
  controls: PileWords['controls'];
}

/** To the step before and after, and to where the step can be seen, or how to measure when it cannot. */
function Ways({ tour, step, controls }: WaysProps) {
  const { id, link } = step;
  return (
    <p className="mt-1.5 flex items-center justify-between gap-2.5">
      <button
        type="button"
        aria-label={controls.previousStep}
        disabled={!hasStepBefore(id)}
        onClick={tour.gauge.goBack}
        className={ARROW}
      >
        ‹
      </button>
      {link ? (
        <a href={link.url} target="_blank" rel="noopener" className={`${BUTTON} bg-ink text-paper whitespace-nowrap`}>
          {link.label}
        </a>
      ) : (
        <span>{controls.measure}</span>
      )}
      <button
        type="button"
        aria-label={controls.nextStep}
        disabled={!hasStepAfter(id)}
        onClick={tour.gauge.goForward}
        className={ARROW}
      >
        ›
      </button>
    </p>
  );
}

/** Said aloud as the cursor goes from step to step. */
function StepWords({ step }: { step: Step }) {
  const { dates, title, text } = step;
  return (
    <div aria-live="polite" aria-atomic="true" className="grid gap-2.5">
      <p className={`${CARD_NOTE} first-letter:uppercase`}>{dates}</p>
      <h2 className="font-figure text-[clamp(1.5625rem,6.6vw,2.125rem)] leading-none tracking-tight text-balance">
        {title}
      </h2>
      {/* Why so high: the card keeps its height from one step to the next, and the camera with it. */}
      <p className="min-h-[5.8em] text-[1.0625rem] leading-snug">{text}</p>
    </div>
  );
}
