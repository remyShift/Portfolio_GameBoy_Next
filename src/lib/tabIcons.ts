import type { SitePage } from './addresses';

// Why its own file: the browser needs it when the visitor goes in, and none of the metadata that only robots read.
export function iconOf(page: SitePage): string {
  return `/assets/icons/${page}.ico`;
}
