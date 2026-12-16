'use client';

import type { ReactNode } from 'react';
import FirstVisit, { type FirstVisitWords } from '@/wheel/FirstVisit';

function fetchBuilding() {
  void import('@/portfolios/door-to-door/scene/TourScene');
}

export default function DoorToDoorFirstVisit({ words, children }: { words: FirstVisitWords; children: ReactNode }) {
  return (
    <FirstVisit portfolio="door-to-door" words={words} fetchPortfolio={fetchBuilding}>
      {children}
    </FirstVisit>
  );
}
