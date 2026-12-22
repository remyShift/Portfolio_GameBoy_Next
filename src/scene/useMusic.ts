import { useEffect } from 'react';
import type { Music } from '@/lib/music/music';
import { isAudioUnlocked, pauseAudioContext, unlockAudioContext } from '@/lib/retroAudio';

/** Starts what is played, and returns what stops it. */
type Play = (ctx: AudioContext) => () => void;

/** Plays the music of a portfolio, from what the visitor presses first until they leave the page. */
export function useMusic(music: Music, play: Play) {
  useEffect(() => {
    const stopListening = [followMusic(music, play), followVisitor(music)];
    // Why: React may build the portfolio again, as it does in development, on a page that already plays sounds.
    music.enter({ isAudioUnlocked: isAudioUnlocked(), isHidden: document.hidden });
    return () => {
      music.stop();
      stopListening.forEach((stop) => stop());
    };
  }, [music, play]);
}

function followMusic({ state }: Music, play: Play): () => void {
  let stopPlaying: (() => void) | undefined;

  return state.subscribe(() => {
    if (state.get() === 'paused') return pauseAudioContext();
    if (state.get() === 'playing') {
      const ctx = unlockAudioContext();
      stopPlaying ??= play(ctx);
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
