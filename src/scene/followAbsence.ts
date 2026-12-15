/** Tells when the window loses the focus or the tab is hidden: what is released then is never heard. Returns what stops listening. */
export function followAbsence(onAbsence: () => void): () => void {
  const listening = new AbortController();
  const { signal } = listening;

  window.addEventListener('blur', onAbsence, { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.visibilityState === 'hidden') onAbsence();
    },
    { signal },
  );
  return () => listening.abort();
}
