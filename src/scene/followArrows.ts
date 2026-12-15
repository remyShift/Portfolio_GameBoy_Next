/** To the left, nowhere, or to the right. */
export type Steering = -1 | 0 | 1;

const STEERING_OF_KEYS: Partial<Record<string, Steering>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Follows the left and right arrow keys for as long as they are down. Returns what stops listening. */
export function followArrows(onSteer: (steering: Steering) => void): () => void {
  const listening = new AbortController();
  const { signal } = listening;

  const press = ({ key, repeat, altKey, ctrlKey, metaKey }: KeyboardEvent) => {
    const steering = STEERING_OF_KEYS[key];
    // With another key, an arrow belongs to the browser: going back, for example.
    if (steering && !repeat && !altKey && !ctrlKey && !metaKey) onSteer(steering);
  };
  const release = ({ key }: KeyboardEvent) => {
    if (STEERING_OF_KEYS[key]) onSteer(0);
  };

  window.addEventListener('keydown', press, { signal });
  window.addEventListener('keyup', release, { signal });
  // A key released in another window is never heard here.
  window.addEventListener('blur', () => onSteer(0), { signal });
  return () => listening.abort();
}
