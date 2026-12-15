import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { followKeys } from './followKeys';

describe('following the keys that a scene uses', () => {
  const USED_KEYS = ['ArrowDown', 'Enter', 's', 'S'];
  let heldKeys: string[];
  let stopFollowing: () => void;

  beforeEach(() => {
    heldKeys = [];
    stopFollowing = followKeys({
      isUsed: (key) => USED_KEYS.includes(key),
      onPress: (key) => {
        heldKeys = [...heldKeys, key];
      },
      onRelease: (key) => {
        heldKeys = heldKeys.filter((heldKey) => heldKey !== key);
      },
    });
  });

  afterEach(() => {
    stopFollowing();
    document.body.replaceChildren();
  });

  function press(key: string, { on = document.body, ...options }: KeyboardEventInit & { on?: Element } = {}) {
    const event = new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true, ...options });
    on.dispatchEvent(event);
    return { isLeftToTheBrowser: !event.defaultPrevented };
  }

  function release(key: string, code = key) {
    window.dispatchEvent(new KeyboardEvent('keyup', { key, code }));
  }

  function focusable(html: string): Element {
    document.body.innerHTML = html;
    const element = document.body.firstElementChild;
    if (!element) throw new Error('Nothing to focus');
    return element;
  }

  it('holds a key until it is released, once even when the keyboard repeats it', () => {
    expect(press('ArrowDown').isLeftToTheBrowser).toBe(false);
    expect(press('ArrowDown', { repeat: true }).isLeftToTheBrowser).toBe(false);
    expect(heldKeys).toEqual(['ArrowDown']);

    release('ArrowDown');
    expect(heldKeys).toEqual([]);
  });

  it('leaves to the browser the keys that the scene does not use', () => {
    expect(press('PageDown').isLeftToTheBrowser).toBe(true);
    expect(heldKeys).toEqual([]);
  });

  it('leaves a key to the browser until it is released when the scene did not use it at first', () => {
    expect(press('ArrowDown', { repeat: true }).isLeftToTheBrowser).toBe(true);
    expect(heldKeys).toEqual([]);
  });

  it.each(['ctrlKey', 'altKey', 'metaKey'])('leaves to the browser its shortcuts with %s', (modifier) => {
    expect(press('s', { [modifier]: true }).isLeftToTheBrowser).toBe(true);
    expect(heldKeys).toEqual([]);
  });

  it('releases a letter whose case changed in between', () => {
    press('S', { code: 'KeyS' });
    release('s', 'KeyS');

    expect(heldKeys).toEqual([]);
  });

  it.each(['<a href="/">Home</a>', '<button>Menu</button>'])('leaves Enter to %s when it has the focus', (html) => {
    const element = focusable(html);

    expect(press('Enter', { on: element }).isLeftToTheBrowser).toBe(true);
    expect(press('ArrowDown', { on: element }).isLeftToTheBrowser).toBe(false);
    expect(heldKeys).toEqual(['ArrowDown']);
  });

  it.each(['<input type="range">', '<textarea></textarea>', '<select></select>'])(
    'leaves every key to %s when it has the focus',
    (html) => {
      expect(press('ArrowDown', { on: focusable(html) }).isLeftToTheBrowser).toBe(true);
      expect(heldKeys).toEqual([]);
    },
  );

  it('releases everything when the window loses the focus, where a key released is never heard', () => {
    press('ArrowDown');
    press('s');
    window.dispatchEvent(new Event('blur'));

    expect(heldKeys).toEqual([]);
  });

  it('releases everything with the Command key, under which a Mac never tells that a key is released', () => {
    press('ArrowDown');
    release('Meta');

    expect(heldKeys).toEqual([]);
  });
});
