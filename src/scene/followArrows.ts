/** To the left, nowhere, or to the right. */
export type Steering = -1 | 0 | 1;

const STEERING_OF_KEYS: Partial<Record<string, Steering>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Follows the left and right arrow keys for as long as they are down. Returns what stops listening. */
export function followArrows(onSteer: (steering: Steering) => void): () => void {
  const listening = new AbortController();
  const { signal } = listening;

  let heldKeys: string[] = [];

  const hold = (keys: string[]) => {
    heldKeys = keys;
    onSteer(STEERING_OF_KEYS[heldKeys.at(-1) ?? ''] ?? 0);
  };
  const press = ({ key, repeat, altKey, ctrlKey, metaKey }: KeyboardEvent) => {
    // With another key, an arrow belongs to the browser: going back, for example.
    if (!STEERING_OF_KEYS[key] || repeat || altKey || ctrlKey || metaKey) return;
    hold([...heldKeys, key]);
  };
  const release = ({ key }: KeyboardEvent) => {
    // Why: a Mac does not tell that an arrow is released while the Command key is down.
    if (key === 'Meta') hold([]);
    else if (STEERING_OF_KEYS[key]) hold(heldKeys.filter((heldKey) => heldKey !== key));
  };

  window.addEventListener('keydown', press, { signal });
  window.addEventListener('keyup', release, { signal });
  // A key released in another window is never heard here.
  window.addEventListener('blur', () => hold([]), { signal });
  return () => listening.abort();
}
