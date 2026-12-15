import { readStored, store } from './browserStorage';

interface VolumeSettingOptions {
  storageKey: string;
  defaultVolume: number;
}

export interface VolumeSetting {
  defaultVolume: number;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  /** Returns the function that unsubscribes. */
  subscribe: (listener: () => void) => () => void;
}

export function createVolumeSetting({ storageKey, defaultVolume }: VolumeSettingOptions): VolumeSetting {
  let current: number | null = null;
  let lastHeard = defaultVolume;
  const listeners = new Set<() => void>();

  function getVolume(): number {
    current ??= readVolume(storageKey) ?? defaultVolume;
    if (current > 0) lastHeard = current;
    return current;
  }

  function setVolume(volume: number): void {
    current = withinBounds(volume);
    if (current > 0) lastHeard = current;
    store('localStorage', storageKey, String(current));
    for (const listener of listeners) listener();
  }

  function toggleMute(): void {
    setVolume(getVolume() > 0 ? 0 : lastHeard);
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { defaultVolume, getVolume, setVolume, toggleMute, subscribe };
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
