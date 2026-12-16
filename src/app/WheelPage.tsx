'use client';

import type { ComponentProps } from 'react';
import FirstVisit from '@/wheel/FirstVisit';
import { fetchPortfolio } from './fetchPortfolio';

/** The page of a portfolio under the wheel. Here the wheel learns how to fetch the others, which it knows nothing about. */
export default function WheelPage(visit: Omit<ComponentProps<typeof FirstVisit>, 'fetchPortfolio'>) {
  return <FirstVisit {...visit} fetchPortfolio={fetchPortfolio} />;
}
