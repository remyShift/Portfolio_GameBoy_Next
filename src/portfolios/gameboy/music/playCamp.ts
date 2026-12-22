import { musicVolume } from '@/lib/audioSettings';
import { playTune } from '@/lib/music/tunePlayer';
import { CAMP } from './camp';
import { createSoundChip } from './soundChip';

// Low on purpose: nobody asked for music, and the sounds of the buttons have to stand out.
const LOUDEST = 0.25;

/** Plays the music of the console, as loud as its wheel says. */
export function playCamp(ctx: AudioContext): () => void {
  return playTune(ctx, {
    tune: CAMP,
    createBand: (...speaker) => createSoundChip(...speaker, CAMP),
    loudness: { getVolume: () => musicVolume.getVolume() * LOUDEST, subscribe: musicVolume.subscribe },
  });
}
