import { BOOT_SEEN_STORAGE_KEY, BOOT_SEEN_VALUE } from '@/constants/bootScreen';
import { readStored, store } from './browserStorage';

export function hasSeenBoot(): boolean {
  return readStored('sessionStorage', BOOT_SEEN_STORAGE_KEY) === BOOT_SEEN_VALUE;
}

export function rememberBootSeen(): void {
  store('sessionStorage', BOOT_SEEN_STORAGE_KEY, BOOT_SEEN_VALUE);
}
