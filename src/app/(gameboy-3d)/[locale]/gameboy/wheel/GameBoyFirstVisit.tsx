'use client';

import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import FirstVisit, { type FirstVisitWords } from '@/wheel/FirstVisit';

function fetchGameBoy() {
  preload('/models/gameboy.glb', { as: 'fetch', crossOrigin: 'anonymous' });
  void import('@/portfolios/gameboy/scene/GameBoyScene');
}

export default function GameBoyFirstVisit({ words, children }: { words: FirstVisitWords; children: ReactNode }) {
  return (
    <FirstVisit portfolio="gameboy" words={words} fetchPortfolio={fetchGameBoy}>
      {children}
    </FirstVisit>
  );
}
