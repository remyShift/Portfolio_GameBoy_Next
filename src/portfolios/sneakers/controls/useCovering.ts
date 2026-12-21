import { useEffect, useRef, useState } from 'react';

/** The parts of a phone's screen that the cards cover at its bottom, for the camera to leave them room. */
export interface Covered {
  /** The story of the box that is out. */
  story: number;
  gauge: number;
}

/** Until the cards are measured, as in the mock-up approved by Rémy. */
export const COVERED_AT_FIRST: Covered = { story: 0.42, gauge: 0.35 };
// In pixels, under a card on a phone, as in the same mock-up.
const MARGIN = 12;

/** What each card covers, as it is measured. Read at each image of the scene, it changes nothing that React draws. */
export function useCovered() {
  const coveredRef = useRef<Covered>({ ...COVERED_AT_FIRST });
  const [cover] = useState(() => ({
    story: (share: number) => {
      coveredRef.current.story = share;
    },
    gauge: (share: number) => {
      coveredRef.current.gauge = share;
    },
  }));
  return { coveredRef, cover };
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
