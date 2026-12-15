type StorageKind = 'localStorage' | 'sessionStorage';

// Why: a browser can refuse storage altogether (blocked cookies) or only writes (full, private
// browsing), by throwing. The site works without it, so a refusal reads as "nothing stored".

export function readStored(kind: StorageKind, key: string): string | null {
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}

export function store(kind: StorageKind, key: string, value: string): void {
  try {
    window[kind].setItem(key, value);
  } catch {
    // Nothing to do: the value lasts as long as the page.
  }
}
