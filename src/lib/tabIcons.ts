import type { Portfolio } from './portfolioChoice';

/** What has an icon in the tab, and a card where its link is shared. */
export type Shared = Portfolio | 'wheel';

// Why its own file: the browser needs it when the visitor goes in, and none of the metadata that only robots read.
export function iconOf(shared: Shared): string {
  return `/assets/icons/${shared}.ico`;
}
