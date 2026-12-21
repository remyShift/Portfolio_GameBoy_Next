import { preload } from 'react-dom';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';

const FETCHES: Record<PortfolioOnTheWheel, () => void> = {
  gameboy: () => {
    preload('/models/gameboy.glb', { as: 'fetch', crossOrigin: 'anonymous' });
    void import('@/portfolios/gameboy/scene/GameBoyScene');
  },
  'door-to-door': () => void import('@/portfolios/door-to-door/scene/TourScene'),
  sneakers: () => void import('@/portfolios/sneakers/scene/PileScene'),
  shift24: () => void import('@/portfolios/shift24/scene/ShopScene'),
};

/** Fetches what the scene of a portfolio needs, without starting it: the one of this page or of another. */
export function fetchPortfolio(portfolio: PortfolioOnTheWheel) {
  FETCHES[portfolio]();
}
