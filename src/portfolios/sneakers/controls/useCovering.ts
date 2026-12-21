import { useEffect, useRef, useState } from 'react';
import { createObservable } from '@/scene/observable';

/** The parts of a phone's screen that the cards cover at its bottom, for the camera to leave them room. */
export interface Covered {
  /** The story of the box that is out. */
  story: number;
  gauge: number;
  emptyBox: number;
}

/** Until the cards are measured, as in the mock-up approved by Rémy. */
export const COVERED_AT_FIRST: Covered = { story: 0.42, gauge: 0.35, emptyBox: 0.3 };
// In pixels, under a card on a phone, as in the same mock-up.
const MARGIN = 12;

/**
 * What each card covers, as it is measured. The scene follows it, to frame the pile again: a frame drawn just before the
 * measure would keep the old one. React draws nothing with it.
 */
export function useCovered() {
  const [covered] = useState(() => createObservable<Covered>(COVERED_AT_FIRST));
  const [cover] = useState(() => {
    const coverWith = (card: keyof Covered) => (share: number) => {
      if (covered.get()[card] !== share) covered.set({ ...covered.get(), [card]: share });
    };
    return { story: coverWith('story'), gauge: coverWith('gauge'), emptyBox: coverWith('emptyBox') };
  });
  return { covered, cover };
}

/** Measures a card as it changes, a longer text or a turned phone: it tells the part of the screen that it covers. */
export function useCovering<Card extends HTMLElement>(onCover: (share: number) => void) {
  const cardRef = useRef<Card>(null);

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
