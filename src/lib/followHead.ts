/**
 * Runs at once, then each time the head of the page changes. Why: React may write it again after the page has opened,
 * with what the server sent. Returns what stops.
 */
export function followHead(update: () => void): () => void {
  update();
  const observer = new MutationObserver(update);
  observer.observe(document.head, { childList: true, subtree: true, characterData: true });
  return () => observer.disconnect();
}
