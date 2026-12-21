import { useEffect } from 'react';
import { musicVolume } from '@/lib/audioSettings';
import { isAudioUnlocked, pauseAudioContext, unlockAudioContext } from '@/lib/retroAudio';
import type { GameBoy } from '../gameBoy';
import { CAMP } from './camp';
import type { Music } from './music';
import { playMusic } from './musicPlayer';

/** Plays the music of the console, from the first button pressed until the visitor leaves the page. */
export function useMusic({ music }: GameBoy) {
  useEffect(() => {
    const stopListening = [followMusic(music), followVisitor(music)];
    // Why: React may build the console again, as it does in development, on a page that already plays sounds.
    music.enter({ isAudioUnlocked: isAudioUnlocked(), isHidden: document.hidden });
    return () => {
      music.stop();
      stopListening.forEach((stop) => stop());
    };
  }, [music]);
}

function followMusic({ state }: Music): () => void {
  let stopPlaying: (() => void) | undefined;

  return state.subscribe(() => {
    if (state.get() === 'paused') return pauseAudioContext();
    if (state.get() === 'playing') {
      const ctx = unlockAudioContext();
      stopPlaying ??= playMusic(ctx, CAMP, musicVolume);
      return;
    }
    stopPlaying?.();
    stopPlaying = undefined;
  });
}

function followVisitor({ state, leave, comeBack }: Music): () => void {
  const listening = new AbortController();
  const { signal } = listening;

  document.addEventListener('visibilitychange', () => (document.hidden ? leave() : comeBack()), { signal });
  // Why: a finger that goes down is not a gesture yet for every browser, only once it is lifted. After a call or a
  // locked screen, iOS may wait for one too.
  for (const gesture of ['pointerup', 'keydown']) {
    window.addEventListener(
      gesture,
      () => {
        if (state.get() === 'playing') unlockAudioContext();
      },
      { signal },
    );
  }
  return () => listening.abort();
}
