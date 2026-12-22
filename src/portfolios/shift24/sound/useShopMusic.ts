import { useCallback, useEffect, useState } from 'react';
import { createMusic, type Music } from '@/lib/music/music';
import { playTune } from '@/lib/music/tunePlayer';
import { useMusic } from '@/scene/useMusic';
import type { Tour } from '../tour';
import { NIGHT_SHIFT } from './nightShift';
import { createShopBand } from './shopBand';
import { shopSound } from './shopSound';

// Low on purpose, under the steps: nobody asked for music.
const LOUDEST = 0.22;
/** What the street hears of it once the doors are open. */
const FROM_THE_STREET = 0.03;
// In seconds: about the time to go through the doors.
const GLIDE = 0.5;

/** Plays the music of the shop once its doors are open: faint from the street, and louder inside. */
export function useShopMusic({ isOpen, isInside }: Tour): Music {
  const [music] = useState(() => createMusic(shopSound));
  const play = useCallback(
    (ctx: AudioContext) =>
      playTune(ctx, {
        tune: NIGHT_SHIFT,
        createBand: createShopBand,
        loudness: {
          getVolume: () => (isInside.get() ? LOUDEST : FROM_THE_STREET),
          subscribe: isInside.subscribe,
          glide: GLIDE,
        },
      }),
    [isInside],
  );
  useMusic(music, play);
  useEffect(() => {
    const startOnceOpen = () => {
      if (isOpen.get()) music.start();
    };
    startOnceOpen();
    return isOpen.subscribe(startOnceOpen);
  }, [music, isOpen]);
  return music;
}
