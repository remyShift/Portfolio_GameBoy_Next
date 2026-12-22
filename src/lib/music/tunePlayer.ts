import type { VolumeSetting } from '@/lib/volumeSetting';
import { createLoop, type Note, type Tune } from './loop';
import { createPlayhead } from './playhead';

const MILLISECONDS_BETWEEN_READINGS = 400;
// Why: a sound scheduled in the block that is already being rendered starts with a click.
const LEAD_SECONDS = 0.1;
const FADE_IN_SECONDS = 3;
// In seconds too. Short enough to be heard at once, long enough not to crackle.
const FADE_OUT = 0.05;
const VOLUME_GLIDE = 0.03;
const MILLISECONDS_TO_FADE_OUT = 500;

/** What plays the notes of a tune. */
export interface Band<Voice extends string> {
  /** `startsAt` is on the clock of the audio context. */
  play: (note: Note<Voice>) => void;
}

/** How loud a tune is, from one moment to the next. */
export type Loudness = Pick<VolumeSetting, 'getVolume' | 'subscribe'> & {
  /** How long it takes to follow a change, in seconds. */
  glide?: number;
};

interface Performance<Voice extends string> {
  tune: Tune<Voice>;
  createBand: (ctx: AudioContext, output: AudioNode) => Band<Voice>;
  loudness: Loudness;
}

/** Plays the tune from its beginning, round after round. Returns what stops it. */
export function playTune<Voice extends string>(
  ctx: AudioContext,
  { tune, createBand, loudness }: Performance<Voice>,
): () => void {
  const startedAt = ctx.currentTime + LEAD_SECONDS;
  const speaker = createSpeaker(ctx, loudness);
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(0, startedAt);
  fade.gain.linearRampToValueAtTime(1, startedAt + FADE_IN_SECONDS);
  fade.connect(speaker.input);

  const band = createBand(ctx, fade);
  const playhead = createPlayhead(createLoop(tune));
  const readOn = () => {
    for (const note of playhead.moveTo(Math.max(ctx.currentTime - startedAt, 0))) {
      band.play({ ...note, startsAt: startedAt + note.startsAt });
    }
  };
  readOn();
  const timer = setInterval(readOn, MILLISECONDS_BETWEEN_READINGS);

  return () => {
    clearInterval(timer);
    speaker.silence();
  };
}

function createSpeaker(ctx: AudioContext, { getVolume, subscribe, glide = VOLUME_GLIDE }: Loudness) {
  const input = ctx.createGain();
  input.gain.value = getVolume();
  input.connect(ctx.destination);
  const stopFollowing = subscribe(() => {
    input.gain.setTargetAtTime(getVolume(), ctx.currentTime, glide);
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
