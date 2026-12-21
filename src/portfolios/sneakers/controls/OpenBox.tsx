import type { RefObject } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { PileWords } from '../pileWords';
import type { Tour } from '../tour';
import { BUTTON } from './styles';

interface OpenBoxProps {
  tour: Tour;
  pile: PileWords;
  /** Gets the focus back when the box is put back. */
  buttonRef: RefObject<HTMLButtonElement | null>;
}

const AT_THE_BOTTOM = `${BUTTON} bg-ink text-paper whitespace-nowrap lying:bottom-6.5 absolute bottom-[max(1.125rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 motion-safe:transition-[opacity,translate] motion-safe:duration-300`;
// Why the `!`: the layer of the controls gives `pointer-events-auto` to its children, which would win.
const GONE = 'pointer-events-none! opacity-0 motion-safe:translate-y-7.5';

/** At each box, opens it: the keyboard's way to what a finger does by pressing the box. */
export default function OpenBox({ tour, pile, buttonRef }: OpenBoxProps) {
  const stop = useObservable(tour.stop);
  const isABoxOut = useObservable(tour.boxOut) !== null;
  const hasLanded = useObservable(tour.hasLanded);
  const box = pile.boxes.find(({ project }) => project === stop);
  // Why: the boxes cannot be opened while they still fall.
  if (!box || !hasLanded) return null;

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-haspopup="dialog"
      onClick={() => tour.openBox(box.project)}
      // Why not inert while a box is out: it gets the focus back once the box is put back.
      className={`${AT_THE_BOTTOM} ${isABoxOut ? GONE : ''}`}
    >
      {pile.controls.open.replace('{name}', box.name)}
    </button>
  );
}
