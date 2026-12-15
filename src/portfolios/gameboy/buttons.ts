import { createObservable, type Observed } from '@/scene/observable';

const DIRECTIONS = ['up', 'down', 'left', 'right'] as const;

export type Direction = (typeof DIRECTIONS)[number];
export type Button = Direction | 'a' | 'b' | 'start' | 'select' | 'light';

export interface Press {
  button: Button;
  /** A direction held down is pressed again and again. */
  isRepeated: boolean;
}

export interface Buttons {
  /** The buttons down, the last one pressed at the end. */
  held: Observed<readonly Button[]>;
  /** A source is whatever holds a button: one finger, one key. It holds one button at a time, or none between two. */
  hold: (source: string, button: Button | null) => void;
  release: (source: string) => void;
  /** Holds a button just long enough to see it go down. */
  tap: (button: Button) => void;
  releaseAll: () => void;
  /** Returns what stops listening. */
  onPress: (listener: (press: Press) => void) => () => void;
}

const TAP = 'tap';
const MILLISECONDS_OF_A_TAP = 120;

export function createButtons(): Buttons {
  let endOfTap: ReturnType<typeof setTimeout> | undefined;
  const held = createObservable<readonly Button[]>([]);
  const buttonsBySource = new Map<string, Button>();
  const { press, repeat, onPress } = createPresses();

  const updateHeld = () => {
    held.set([...new Set(buttonsBySource.values())]);
    repeat(held.get().findLast(isDirection));
  };

  const release = (source: string) => {
    buttonsBySource.delete(source);
    updateHeld();
  };
  const hold = (source: string, button: Button | null) => {
    if (button === null) return release(source);
    if (buttonsBySource.get(source) === button) return;
    const wasHeld = held.get().includes(button);
    buttonsBySource.delete(source);
    buttonsBySource.set(source, button);
    updateHeld();
    if (!wasHeld) press(button);
  };

  return {
    held,
    hold,
    release,
    tap: (button) => {
      clearTimeout(endOfTap);
      hold(TAP, button);
      endOfTap = setTimeout(() => release(TAP), MILLISECONDS_OF_A_TAP);
    },
    releaseAll: () => {
      buttonsBySource.clear();
      updateHeld();
    },
    onPress,
  };
}

/** Tells the presses, those the visitor makes and those that repeat the direction held. */
function createPresses() {
  const listeners = new Set<(press: Press) => void>();
  const tell = (press: Press) => {
    for (const listener of listeners) listener(press);
  };

  return {
    press: (button: Button) => tell({ button, isRepeated: false }),
    repeat: createRepetition((button) => tell({ button, isRepeated: true })),
    onPress: (listener: (press: Press) => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function isDirection(button: Button): button is Direction {
  return DIRECTIONS.some((direction) => direction === button);
}

// Long enough for a short press to move one step only.
const MILLISECONDS_BEFORE_REPEATING = 320;
const MILLISECONDS_BETWEEN_REPETITIONS = 140;

/** Returns what sets the direction to repeat, from now on and until the next one. */
function createRepetition(onRepeat: (direction: Direction) => void) {
  let repeated: Direction | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const repeatAfter = (direction: Direction, delay: number) => {
    timer = setTimeout(() => {
      repeatAfter(direction, MILLISECONDS_BETWEEN_REPETITIONS);
      onRepeat(direction);
    }, delay);
  };

  return (direction: Direction | undefined) => {
    if (direction === repeated) return;
    clearTimeout(timer);
    repeated = direction;
    if (direction) repeatAfter(direction, MILLISECONDS_BEFORE_REPEATING);
  };
}
