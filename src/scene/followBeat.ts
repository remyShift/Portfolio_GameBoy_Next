/** Calls back regularly, but for a hidden tab or a visitor who prefers less motion. Returns what stops it. */
export function followBeat(onBeat: () => void, milliseconds: number): () => void {
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listening = new AbortController();
  const { signal } = listening;
  let timer: ReturnType<typeof setInterval> | undefined;

  const restart = () => {
    clearInterval(timer);
    const isWatched = document.visibilityState === 'visible' && !lessMotion.matches;
    if (isWatched) timer = setInterval(onBeat, milliseconds);
  };

  document.addEventListener('visibilitychange', restart, { signal });
  lessMotion.addEventListener('change', restart, { signal });
  restart();
  return () => {
    listening.abort();
    clearInterval(timer);
  };
}
