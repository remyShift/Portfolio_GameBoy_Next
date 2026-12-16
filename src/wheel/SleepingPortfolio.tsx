'use client';

import { memo, type ReactNode, Suspense, use } from 'react';
import type { Draw } from './draw';

interface SleepingPortfolioProps {
  draw: Draw;
  children: ReactNode;
}

/**
 * The page of the portfolio as the server sent it, words included. React leaves its HTML alone until the draw is done,
 * so two scenes never share the phone while the wheel turns.
 * Why memo: React throws that HTML away, and writes it again, when this part changes before it wakes.
 */
export default memo(function SleepingPortfolio({ draw, children }: SleepingPortfolioProps) {
  return (
    <Suspense fallback={null}>
      <Sleeping draw={draw}>{children}</Sleeping>
    </Suspense>
  );
});

function Sleeping({ draw, children }: SleepingPortfolioProps) {
  // Why: the server sends the words at once, and nobody would ever wake them there.
  if (typeof window !== 'undefined') use(draw.opening);
  return children;
}
