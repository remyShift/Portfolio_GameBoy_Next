'use client';

import { type RefObject, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Cartridges } from '@/portfolios/gameboy/cartridges/cartridges';
import type { Visitor } from '@/portfolios/gameboy/consoleMotion';
import { scrollToPlayFrom } from '@/portfolios/gameboy/journey';

/** Scrolls to where one plays as soon as a cartridge goes to the slot: there the project faces the visitor. */
export function useWayToPlay({ deck }: Cartridges, visitorRef: RefObject<Visitor>) {
  const screenHeight = useThree((state) => state.size.height);

  useEffect(() => {
    let { wanted } = deck.get();
    return deck.subscribe(() => {
      const isAsked = deck.get().wanted !== wanted;
      ({ wanted } = deck.get());
      if (!isAsked || !wanted) return;

      const { scrolled, prefersLessMotion } = visitorRef.current;
      const scrollToPlay = scrollToPlayFrom(scrolled);
      if (scrollToPlay === scrolled) return;
      window.scrollTo({ top: scrollToPlay * screenHeight, behavior: prefersLessMotion ? 'instant' : 'smooth' });
    });
  }, [deck, visitorRef, screenHeight]);
}
