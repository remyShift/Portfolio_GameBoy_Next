import { followAbsence } from './followAbsence';

interface KeyListeners {
  /** Asked when a key goes down. The scene keeps the key until it is released, and the browser does nothing with it. */
  isUsed: (key: string) => boolean;
  onPress: (key: string) => void;
  onRelease: (key: string) => void;
}

const FIELDS = 'input, select, textarea, [contenteditable]';
const PRESSED_WITH_ENTER = 'a[href], button, summary';

/** Follows the keys of the keyboard that a scene uses. Returns what stops listening. */
export function followKeys({ isUsed, onPress, onRelease }: KeyListeners): () => void {
  const listening = new AbortController();
  const { signal } = listening;
  // Why: a letter released after the Shift key is not the one pressed, but its place on the keyboard is the same.
  const keysByPlace = new Map<string, string>();

  const press = (event: KeyboardEvent) => {
    const { key, code, repeat } = event;
    if (!keysByPlace.has(code)) {
      if (repeat || isShortcut(event) || isForFocusedElement(event) || !isUsed(key)) return;
      keysByPlace.set(code, key);
      onPress(key);
    }
    event.preventDefault();
  };
  const release = (place: string) => {
    const key = keysByPlace.get(place);
    keysByPlace.delete(place);
    if (key !== undefined) onRelease(key);
  };
  const releaseAll = () => [...keysByPlace.keys()].forEach(release);

  window.addEventListener('keydown', press, { signal });
  window.addEventListener(
    'keyup',
    ({ key, code }) => {
      // Why: a Mac does not tell that a key is released while the Command key is down.
      if (key === 'Meta') releaseAll();
      else release(code);
    },
    { signal },
  );
  const stopFollowingAbsence = followAbsence(releaseAll);

  return () => {
    listening.abort();
    stopFollowingAbsence();
  };
}

/** With another key, an arrow or a letter belongs to the browser: going back or saving, for example. */
function isShortcut({ altKey, ctrlKey, metaKey }: KeyboardEvent): boolean {
  return altKey || ctrlKey || metaKey;
}

function isForFocusedElement({ key, target }: KeyboardEvent): boolean {
  if (!(target instanceof Element)) return false;
  return target.matches(FIELDS) || (key === 'Enter' && target.matches(PRESSED_WITH_ENTER));
}
