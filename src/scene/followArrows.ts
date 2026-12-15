import { followKeys } from './followKeys';

/** To the left, nowhere, or to the right. */
export type Steering = -1 | 0 | 1;

interface ArrowListeners {
  /** Asked when an arrow goes down: the scene may use it for something else. */
  canSteer: () => boolean;
  onSteer: (steering: Steering) => void;
}

const STEERING_OF_KEYS: Partial<Record<string, Steering>> = { ArrowLeft: -1, ArrowRight: 1 };

/** Follows the left and right arrow keys for as long as they are down. Returns what stops listening. */
export function followArrows({ canSteer, onSteer }: ArrowListeners): () => void {
  let heldKeys: string[] = [];

  const hold = (keys: string[]) => {
    heldKeys = keys;
    onSteer(STEERING_OF_KEYS[heldKeys.at(-1) ?? ''] ?? 0);
  };

  return followKeys({
    isUsed: (key) => key in STEERING_OF_KEYS && canSteer(),
    onPress: (key) => hold([...heldKeys, key]),
    onRelease: (key) => hold(heldKeys.filter((heldKey) => heldKey !== key)),
  });
}
