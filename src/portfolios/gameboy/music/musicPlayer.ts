import type { VolumeSetting } from '@/lib/volumeSetting';
import { createLoop, type Tune } from './loop';
import { createPlayhead } from './playhead';
import { createSoundChip, type Sounds } from './soundChip';

// Low on purpose: nobody asked for music, and the sounds of the buttons have to stand out.
const LOUDEST = 0.25;
const MILLISECONDS_BETWEEN_READINGS = 400;
// Why: a sound scheduled in the block that is already being rendered starts with a click.
const LEAD_SECONDS = 0.1;
const FADE_IN_SECONDS = 3;
// In seconds too. Short enough to be heard at once, long enough not to crackle.
const FADE_OUT = 0.05;
const VOLUME_GLIDE = 0.03;
const MILLISECONDS_TO_FADE_OUT = 500;

/** Plays the tune from its beginning, round after round. Returns what stops it. */
export function playMusic(ctx: AudioContext, tune: Tune & Sounds, volume: VolumeSetting): () => void {
  const startedAt = ctx.currentTime + LEAD_SECONDS;
  const loudness = createLoudness(ctx, volume);
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(0, startedAt);
  fade.gain.linearRampToValueAtTime(1, startedAt + FADE_IN_SECONDS);
  fade.connect(loudness.input);

  const chip = createSoundChip(ctx, fade, tune);
  const playhead = createPlayhead(createLoop(tune));
  const readOn = () => {
    for (const note of playhead.moveTo(Math.max(ctx.currentTime - startedAt, 0))) {
      chip.play({ ...note, startsAt: startedAt + note.startsAt });
    }
  };
  readOn();
  const timer = setInterval(readOn, MILLISECONDS_BETWEEN_READINGS);

  return () => {
    clearInterval(timer);
    loudness.silence();
  };
}

/** Follows the volume wheel. */
function createLoudness(ctx: AudioContext, volume: VolumeSetting) {
  const input = ctx.createGain();
  const loudness = () => volume.getVolume() * LOUDEST;
  input.gain.value = loudness();
  input.connect(ctx.destination);
  const stopFollowing = volume.subscribe(() => {
    input.gain.setTargetAtTime(loudness(), ctx.currentTime, VOLUME_GLIDE);
  });

  return {
    input,
    silence: () => {
      stopFollowing();
      input.gain.setTargetAtTime(0, ctx.currentTime, FADE_OUT);
      // The notes already scheduled go on behind, unheard.
      setTimeout(() => input.disconnect(), MILLISECONDS_TO_FADE_OUT);
    },
  };
}
