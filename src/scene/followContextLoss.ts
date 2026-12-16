/**
 * Tells when the browser threw away all that a canvas had drawn, which a phone does to a tab left in the background: at
 * once, or when the visitor comes back. Returns what stops listening.
 */
export function followContextLoss(canvas: HTMLCanvasElement, onLoss: () => void): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  let isLost = false;

  const tellOnceSeen = () => {
    if (!isLost || document.visibilityState === 'hidden') return;
    isLost = false;
    onLoss();
  };

  canvas.addEventListener(
    'webglcontextlost',
    () => {
      isLost = true;
      tellOnceSeen();
    },
    { signal },
  );
  document.addEventListener('visibilitychange', tellOnceSeen, { signal });
  return () => listening.abort();
}
