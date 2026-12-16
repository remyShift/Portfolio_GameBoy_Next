import { readStored, store } from './browserStorage';

interface VolumeSettingOptions {
  storageKey: string;
  defaultVolume: number;
}

export interface VolumeSetting {
  defaultVolume: number;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  /** Returns the function that unsubscribes. */
  subscribe: (listener: () => void) => () => void;
}

export function createVolumeSetting({ storageKey, defaultVolume }: VolumeSettingOptions): VolumeSetting {
  let current: number | null = null;
  const listeners = new Set<() => void>();

  function getVolume(): number {
    current ??= readVolume(storageKey) ?? defaultVolume;
    return current;
  }

  function setVolume(volume: number): void {
    current = withinBounds(volume);
    store('localStorage', storageKey, String(current));
    for (const listener of listeners) listener();
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { defaultVolume, getVolume, setVolume, subscribe };
}

function readVolume(storageKey: string): number | null {
  const stored = readStored('localStorage', storageKey);
  if (stored === null || stored.trim() === '') return null;
  const volume = Number(stored);
  return Number.isFinite(volume) ? withinBounds(volume) : null;
}

function withinBounds(volume: number): number {
  return Math.max(0, Math.min(1, volume));
}
