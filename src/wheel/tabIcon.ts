import { followHead } from '@/lib/followHead';
import { iconOf } from '@/lib/tabIcons';

/**
 * The page is no longer the one of the wheel: its tab takes the icon at this address. Why by hand: no other page was
 * opened, so nothing else changes it. Returns what stops.
 */
export function keepTabIcon(icon: string): () => void {
  const wheelIcon = `link[rel="icon"][href="${iconOf('wheel')}"]`;
  return followHead(() => {
    for (const link of document.head.querySelectorAll(wheelIcon)) link.setAttribute('href', icon);
  });
}
