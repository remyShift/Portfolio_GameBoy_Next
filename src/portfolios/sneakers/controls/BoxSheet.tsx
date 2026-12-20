import { type RefObject, useEffect, useId, useRef } from 'react';
import { KEEPS_POINTER } from '@/scene/followDrag';
import { useModal } from '@/scene/useModal';
import { useObservable } from '@/scene/useObservable';
import type { Box, PileWords } from '../pileWords';
import type { Tour } from '../tour';
import { BUTTON } from './styles';
import { KEEPS_ARROWS } from './useKeys';

interface BoxSheetProps {
  tour: Tour;
  pile: PileWords;
  /** The scene follows the finger on what the sheet does not cover. */
  sheetRef: RefObject<HTMLDialogElement | null>;
  /** Told the part of the screen that the sheet covers, for the camera to leave it room. */
  onCover: (share: number) => void;
  /** Once the box is put back. */
  onClosed: () => void;
}

// Why the whole screen: what the card does not cover is the scene, where the finger turns the object or puts it back.
const OVER_THE_SCENE =
  'fixed inset-0 m-0 h-full max-h-none w-full max-w-none touch-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent';
const CARD =
  'bg-paper text-ink lying:inset-x-auto lying:right-[max(4.375rem,6vw)] lying:bottom-1/2 lying:w-[min(25rem,40vw)] lying:translate-y-1/2 lying:p-7 absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] grid touch-pan-y gap-2.5 rounded-md p-5 motion-safe:transition-[opacity,translate] motion-safe:duration-500';
const CARD_AWAY = 'pointer-events-none opacity-0 motion-safe:translate-y-10 motion-safe:lying:translate-x-10';
const STORY =
  'lying:max-h-[46vh] max-h-[clamp(110px,62vh-310px,30vh)] overflow-y-auto overscroll-contain text-[1.0625rem] leading-snug';
// Under the card on a phone, as in the mock-up approved by Rémy.
const MARGIN = 12;

/** The story of the box that is out, its link, and the way to put it back. */
export default function BoxSheet({ tour, pile, sheetRef, onCover, onClosed }: BoxSheetProps) {
  const out = useObservable(tour.boxOut);
  const titleRef = useModal(sheetRef, { isOpen: out !== null && !out.isPutBack });
  const cardRef = useCovering(onCover);
  const titleId = useId();
  const box = pile.boxes.find(({ project }) => project === out?.box);

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={titleId}
      className={OVER_THE_SCENE}
      onClose={() => {
        tour.closeBox();
        onClosed();
      }}
    >
      <div ref={cardRef} {...KEEPS_POINTER} {...KEEPS_ARROWS} className={`${CARD} ${out?.isReadable ? '' : CARD_AWAY}`}>
        {box && (
          <Story
            box={box}
            titleId={titleId}
            titleRef={titleRef}
            closeLabel={pile.controls.close}
            onClose={tour.closeBox}
          />
        )}
      </div>
    </dialog>
  );
}

interface StoryProps {
  box: Box;
  titleId: string;
  titleRef: RefObject<HTMLHeadingElement | null>;
  closeLabel: string;
  onClose: () => void;
}

function Story({ box, titleId, titleRef, closeLabel, onClose }: StoryProps) {
  const { name, colourway, story, link } = box;
  return (
    <>
      <h2 ref={titleRef} id={titleId} tabIndex={-1} className="font-figure text-[1.75rem] leading-none outline-none">
        {name}
      </h2>
      <p className="text-kraft text-[0.9375rem] font-bold">{colourway}</p>
      {/* Why it takes the focus: a story longer than its room scrolls with the arrows too. */}
      <div tabIndex={0} className={`${STORY} focus-visible:outline-ink focus-visible:outline-3`}>
        <p>{story}</p>
      </div>
      <p className="mt-1.5 flex flex-wrap gap-2.5">
        {link && (
          <a href={link.url} target="_blank" rel="noopener" className={`${BUTTON} bg-ink text-paper`}>
            {link.label}
          </a>
        )}
        <button type="button" onClick={onClose} className={`${BUTTON} bg-ink text-paper cursor-pointer`}>
          {closeLabel}
        </button>
      </p>
    </>
  );
}

/** Measures the card as it changes, a longer story or a turned phone. */
function useCovering(onCover: (share: number) => void) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => {
      // Why: a closed sheet has no height, but the box goes back as it came, with room for the story.
      if (card.offsetHeight > 0) onCover((card.offsetHeight + MARGIN) / window.innerHeight);
    };
    const watching = new ResizeObserver(measure);
    watching.observe(card);
    window.addEventListener('resize', measure);
    return () => {
      watching.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [onCover]);

  return cardRef;
}
