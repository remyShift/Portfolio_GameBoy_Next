import type { VolumeSetting } from '@/lib/volumeSetting';
import type { Observed } from '@/scene/observable';

export const LOUDEST_NOTCH = 10;

interface Volumes {
  music: VolumeSetting;
  sounds: VolumeSetting;
}

/** The share of the wheel that each volume takes: 1 for the louder of the two. */
interface Balance {
  music: number;
  sounds: number;
}

export interface VolumeWheel {
  /** From 0, silent, to `LOUDEST_NOTCH`. */
  notch: Observed<number>;
  turnTo: (notch: number) => void;
}

/** Turns the music and the sounds up and down together. It keeps the balance between them, even through silence. */
export function createVolumeWheel({ music, sounds }: Volumes): VolumeWheel {
  let balance = balanceOf(music.defaultVolume, sounds.defaultVolume);
  const loudest = () => Math.max(music.getVolume(), sounds.getVolume());

  return {
    notch: {
      get: () => Math.round(loudest() * LOUDEST_NOTCH),
      subscribe: (listener) => {
        const stopListening = [music.subscribe(listener), sounds.subscribe(listener)];
        return () => stopListening.forEach((stop) => stop());
      },
    },
    turnTo: (notch) => {
      if (loudest() > 0) balance = balanceOf(music.getVolume(), sounds.getVolume());
      const volume = closestNotch(notch) / LOUDEST_NOTCH;
      music.setVolume(balance.music * volume);
      sounds.setVolume(balance.sounds * volume);
    },
  };
}

function balanceOf(music: number, sounds: number): Balance {
  const loudest = Math.max(music, sounds);
  return { music: music / loudest, sounds: sounds / loudest };
}

function closestNotch(notch: number): number {
  return Math.min(Math.max(Math.round(notch), 0), LOUDEST_NOTCH);
}
