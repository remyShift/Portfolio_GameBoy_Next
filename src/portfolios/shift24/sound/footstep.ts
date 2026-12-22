import { isAudioUnlocked, unlockAudioContext } from '@/lib/retroAudio';
import type { Ground } from '../stride';
import { shopSound } from './shopSound';

/** A short breath of noise: what a shoe makes when it hits something. */
interface Rub {
  filter: BiquadFilterType;
  hertz: number;
  resonance: number;
  volume: number;
  /** In seconds, as `lasts`. */
  after: number;
  lasts: number;
}

// Why nothing under 300 Hz: the speaker of a phone would not play it.
const HEEL: Rub = { filter: 'bandpass', hertz: 420, resonance: 1.2, volume: 0.5, after: 0, lasts: 0.07 };
const SOUNDS: Record<Ground, Rub[]> = {
  // The sole, then the water that it pushes away.
  street: [
    HEEL,
    { filter: 'bandpass', hertz: 1500, resonance: 0.8, volume: 0.16, after: 0.015, lasts: 0.09 },
    { filter: 'highpass', hertz: 3200, resonance: 0.5, volume: 0.07, after: 0.03, lasts: 0.16 },
  ],
  // Dry and clear, on tiles.
  floor: [
    { ...HEEL, volume: 0.4 },
    { filter: 'bandpass', hertz: 1900, resonance: 1.6, volume: 0.22, after: 0.004, lasts: 0.035 },
  ],
};
// Low on purpose: nobody asked for sound.
const LOUDNESS = 1;
// Two steps are never quite the same.
const UNEVENNESS = 0.24;
const NOISE_SECONDS = 0.5;
const LONGEST_RUB = 0.2;
const ATTACK_SECONDS = 0.003;
// Why: a sound scheduled in the block that is already being rendered starts with a click.
const LEAD_SECONDS = 0.02;
// Why: an exponential ramp never reaches zero.
const SILENCE = 0.0001;

/** Plays a step on this ground, if the visitor lets the shop be heard. */
export function playFootstep(ground: Ground) {
  if (!shopSound.isOn() || !isAudioUnlocked()) return;
  const ctx = unlockAudioContext();
  for (const rub of SOUNDS[ground]) playRub(ctx, rub);
}

function playRub(ctx: AudioContext, { filter, hertz, resonance, volume, after, lasts }: Rub) {
  const startsAt = ctx.currentTime + LEAD_SECONDS + after;
  const source = ctx.createBufferSource();
  source.buffer = noiseOf(ctx);
  const tone = ctx.createBiquadFilter();
  tone.type = filter;
  tone.frequency.value = uneven(hertz);
  tone.Q.value = resonance;
  const envelope = ctx.createGain();
  const peak = uneven(volume) * LOUDNESS;
  envelope.gain.setValueAtTime(SILENCE, startsAt);
  envelope.gain.exponentialRampToValueAtTime(peak, startsAt + ATTACK_SECONDS);
  envelope.gain.exponentialRampToValueAtTime(SILENCE, startsAt + ATTACK_SECONDS + lasts);
  source.connect(tone).connect(envelope).connect(ctx.destination);
  source.start(startsAt, Math.random() * (NOISE_SECONDS - LONGEST_RUB));
  source.stop(startsAt + ATTACK_SECONDS + lasts);
}

function uneven(value: number): number {
  return value * (1 + aroundZero() * UNEVENNESS);
}

const HALF = 0.5;

function aroundZero(): number {
  return Math.random() - HALF;
}

let noise: AudioBuffer | undefined;

function noiseOf(ctx: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ctx.createBuffer(1, NOISE_SECONDS * ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let at = 0; at < samples.length; at++) samples[at] = aroundZero();
  return noise;
}
