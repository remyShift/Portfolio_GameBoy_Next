'use client';

import { useSyncExternalStore } from 'react';

/** Why: a hidden link can still be followed by a screen reader, but Tab must not land where nothing shows. */
export type LinkFocus = { tabIndex?: -1 };

/**
 * For the links of a text that a scene hides. Without JavaScript the scene never comes and nothing can tell: the style
 * sheet shows the text by itself, so its links stay within reach in the HTML that the server sends.
 */
export function useLinkFocus({ isShown }: { isShown: boolean }): LinkFocus {
  const hasJavaScript = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
  return isShown || !hasJavaScript ? {} : { tabIndex: -1 };
}

function neverChanges() {
  return () => undefined;
}
