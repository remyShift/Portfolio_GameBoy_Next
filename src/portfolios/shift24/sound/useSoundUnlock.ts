import { useEffect } from 'react';
import { unlockAudioContext } from '@/lib/retroAudio';
import { shopSound } from './shopSound';

/** Lets the shop be heard from the first press on, wherever it is: the doors, a button or a key. */
export function useSoundUnlock() {
  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    // Why at every press: after a call or a locked screen, iOS waits for another one.
    const unlock = () => {
      if (shopSound.isOn()) unlockAudioContext();
    };
    window.addEventListener('click', unlock, { signal });
    window.addEventListener('keydown', unlock, { signal });
    return () => listening.abort();
  }, []);
}
