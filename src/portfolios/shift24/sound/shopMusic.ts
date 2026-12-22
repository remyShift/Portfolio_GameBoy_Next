import { createMusic, type Music } from '@/lib/music/music';
import type { Loudness } from '@/lib/music/tunePlayer';
import type { SwitchSetting } from '@/lib/switchSetting';
import type { Tour } from '../tour';

export interface ShopMusic extends Music {
  /** The visitor presses something, anywhere: a browser plays nothing before. */
  press: () => void;
  loudness: Loudness;
}

// Low on purpose, under the steps: nobody asked for music.
const INSIDE = 0.22;
/** What the street hears of it once the doors are open. */
const FROM_THE_STREET = 0.03;
// In seconds: about the time to go through the doors.
const GLIDE = 0.5;

/** The music of the shop, which starts once its doors are open and the visitor has pressed something. */
export function createShopMusic(
  { isOpen, isInside }: Pick<Tour, 'isOpen' | 'isInside'>,
  choice: SwitchSetting,
): ShopMusic {
  const music = createMusic(choice);
  let hasPressed = false;
  const startOnceOpen = () => {
    if (hasPressed && isOpen.get()) music.start();
  };
  isOpen.subscribe(startOnceOpen);

  return {
    ...music,
    enter: ({ isAudioUnlocked, isHidden }) => {
      hasPressed = isAudioUnlocked;
      music.enter({ isAudioUnlocked: isAudioUnlocked && isOpen.get(), isHidden });
    },
    press: () => {
      hasPressed = true;
      startOnceOpen();
    },
    loudness: {
      getVolume: () => (isInside.get() ? INSIDE : FROM_THE_STREET),
      subscribe: isInside.subscribe,
      glide: GLIDE,
    },
  };
}
