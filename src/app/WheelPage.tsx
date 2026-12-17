'use client';

import type { ComponentProps } from 'react';
import PortfolioUnderWheel from '@/wheel/PortfolioUnderWheel';
import { fetchPortfolio } from './fetchPortfolio';

/** The page of a portfolio under the wheel. Here the wheel learns how to fetch the others, which it knows nothing about. */
export default function WheelPage(props: Omit<ComponentProps<typeof PortfolioUnderWheel>, 'fetchPortfolio'>) {
  return <PortfolioUnderWheel {...props} fetchPortfolio={fetchPortfolio} />;
}
