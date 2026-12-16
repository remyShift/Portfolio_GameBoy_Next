import { iconOf } from '@/lib/pageMetadata';

/** What the browser shows of a page in its tab. */
export interface Tab {
  title: string;
  /** The address of its icon. */
  icon: string;
}

/**
 * The page is no longer the one of the wheel: its tab takes this title and this icon. Why by hand: no other page was
 * opened, so nothing else changes them. Returns what stops.
 */
export function keepInTab({ title, icon }: Tab): () => void {
  const wheelTitle = document.title;
  const wheelIcon = `link[rel="icon"][href="${iconOf('wheel')}"]`;
  const show = () => {
    if (document.title === wheelTitle) document.title = title;
    for (const link of document.head.querySelectorAll(wheelIcon)) link.setAttribute('href', icon);
  };

  show();
  // Why: React may write the head of the page after the portfolio has opened, when the wheel does not come.
  const observer = new MutationObserver(show);
  observer.observe(document.head, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}
