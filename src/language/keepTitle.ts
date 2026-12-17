import { followHead } from '@/lib/followHead';

/** The tab takes this title, whatever the page came with. Returns what stops. */
export function keepTitle(title: string): () => void {
  return followHead(() => {
    if (document.title !== title) document.title = title;
  });
}
