import { type RefObject, useId } from 'react';
import { KEEPS_POINTER } from '@/scene/followDrag';
import { useModal } from '@/scene/useModal';
import { useObservable } from '@/scene/useObservable';
import type { Box, PileWords } from '../pileWords';
import type { Tour } from '../tour';
import { BUTTON, CARD, CARD_AWAY, CARD_NOTE } from './styles';
import { useCovering } from './useCovering';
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
const STORY =
  'lying:max-h-[46vh] max-h-[clamp(110px,62vh-310px,30vh)] overflow-y-auto overscroll-contain text-[1.0625rem] leading-snug';

/** The story of the box that is out, its link, and the way to put it back. */
export default function BoxSheet({ tour, pile, sheetRef, onCover, onClosed }: BoxSheetProps) {
  const out = useObservable(tour.boxOut);
  const titleRef = useModal(sheetRef, { isOpen: out !== null && !out.isPutBack });
  const cardRef = useCovering<HTMLDivElement>(onCover);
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
      <p className={CARD_NOTE}>{colourway}</p>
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
