import { useCallback, useEffect } from 'react';
import { playTune } from '@/lib/music/tunePlayer';
import { unlockAudioContext } from '@/lib/retroAudio';
import { useMusic } from '@/scene/useMusic';
import { NIGHT_SHIFT } from './nightShift';
import { createShopBand } from './shopBand';
import type { ShopMusic } from './shopMusic';

/** Lets the shop be heard from the first press on, wherever it is: the doors, a button or a key. */
export function useShopSound(music: ShopMusic) {
  const { loudness } = music;
  const play = useCallback(
    (ctx: AudioContext) => playTune(ctx, { tune: NIGHT_SHIFT, createBand: createShopBand, loudness }),
    [loudness],
  );
  useMusic(music, play);

  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;
    const press = () => {
      // Why at every press: after a call or a locked screen, iOS waits for another one.
      if (music.isOn()) unlockAudioContext();
      music.press();
    };
    window.addEventListener('click', press, { signal });
    window.addEventListener('keydown', press, { signal });
    return () => listening.abort();
  }, [music]);
}
