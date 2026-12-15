'use client';

import { useSyncExternalStore } from 'react';
import type { VolumeSetting } from '@/lib/volumeSetting';

export function useVolume(setting: VolumeSetting): number {
  return useSyncExternalStore(setting.subscribe, setting.getVolume, () => setting.defaultVolume);
}
