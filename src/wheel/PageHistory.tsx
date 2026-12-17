'use client';

import { useEffect } from 'react';
import { openAgain } from '@/language/openAgain';
import { followHistory } from './followHistory';

/**
 * On every page, for the back button to lead from a portfolio to the wheel. Why on the page of a portfolio too: once
 * reloaded, it is still the same page for the browser, which only changes the address.
 */
export default function PageHistory() {
  useEffect(() => followHistory(openAgain), []);
  return null;
}
