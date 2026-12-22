import type { Note } from '@/lib/music/loop';
import { frequencyOf } from '@/lib/music/pitch';
import type { Band } from '@/lib/music/tunePlayer';

/** The four voices of the console. Each plays one key at a time. */
export type ConsoleVoice = 'pulse1' | 'pulse2' | 'wave' | 'noise';

/** How the volume of a note goes. The times are in seconds. */
interface Instrument {
  volume: number;
  attack: number;
  /** How long a held note takes to lose most of its volume. */
  decay: number;
  release: number;
  /** In hundredths of a semitone. */
  vibrato?: number;
}

interface SquareInstrument extends Instrument {
  /** The share of the time that the wave stays up: the smaller, the thinner the sound. */
  duty: number;
}

/** How a tune sounds. */
export interface Sounds {
  instruments: {
    pulse1: SquareInstrument;
    pulse2: SquareInstrument;
    wave: Instrument;
    noise: Pick<Instrument, 'volume'>;
  };
  /** How late the echo of the square waves comes, in seconds. */
  echoDelay: number;
}

const HARMONICS = 32;
// Rounder than a square, with enough harmonics for a phone, which hardly plays the note itself.
const SOFT_WAVE = { harmonics: 8, volume: 0.6, slope: 1.25 };
// 2 / π: the first harmonic of a square wave that goes from -0.5 to 0.5.
const SQUARE_WAVE_STRENGTH = 0.6366;
const NOISE_BITS = 15;
// Why: a share of the volume, because an exponential ramp never reaches zero.
const SILENCE = 0.0001;
// After this many times its release, nothing is left to hear of a note.
const RELEASES_TO_SILENCE = 7;
const VIBRATO = { hertz: 5, delay: 0.35, rise: 0.4 };
// Why: the bare square waves are tiring after a minute. The speaker of the console rounded them too.
const ROUNDING = { hertz: 5200, resonance: 0.3 };
const ECHO = { feedback: 0.32, volume: 0.3, hertz: 2400 };

interface Drum {
  filter: BiquadFilterType;
  hertz: number;
  volume: number;
  attack: number;
  seconds: number;
}

const DRUMS: Readonly<Record<string, Drum>> = {
  kick: { filter: 'lowpass', hertz: 260, volume: 3, attack: 0.002, seconds: 0.12 },
  hat: { filter: 'highpass', hertz: 6500, volume: 0.9, attack: 0.001, seconds: 0.04 },
};

/** Plays the four voices of the console into `output`. */
export function createSoundChip(
  ctx: BaseAudioContext,
  output: AudioNode,
  { instruments, echoDelay }: Sounds,
): Band<ConsoleVoice> {
  const speaker = createSpeaker(ctx, output, echoDelay);
  const waves = {
    pulse1: createSquareWave(ctx, instruments.pulse1.duty),
    pulse2: createSquareWave(ctx, instruments.pulse2.duty),
    wave: createSoftWave(ctx),
  };
  const noise = createNoise(ctx);

  return {
    play: (note) => {
      const { voice } = note;
      if (voice === 'noise') return playDrum({ ctx, noise, output: speaker.dry }, note, instruments.noise.volume);
      const output = voice === 'wave' ? speaker.dry : speaker.echoed;
      playKey({ ctx, wave: waves[voice], output }, note, instruments[voice]);
    },
  };
}

interface KeyOutlet {
  ctx: BaseAudioContext;
  wave: PeriodicWave;
  output: AudioNode;
}

function playKey(
  { ctx, wave, output }: KeyOutlet,
  { key, startsAt, seconds }: Note<ConsoleVoice>,
  instrument: Instrument,
) {
  const { volume, attack, decay, release, vibrato } = instrument;
  const oscillator = ctx.createOscillator();
  oscillator.setPeriodicWave(wave);
  oscillator.frequency.value = frequencyOf(key);

  const endsAt = startsAt + seconds;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, startsAt);
  envelope.gain.linearRampToValueAtTime(volume, startsAt + attack);
  envelope.gain.setTargetAtTime(volume * SILENCE, startsAt + attack, decay);
  envelope.gain.setTargetAtTime(0, endsAt, release);

  oscillator.connect(envelope).connect(output);
  oscillator.start(startsAt);
  const silentAt = endsAt + release * RELEASES_TO_SILENCE;
  oscillator.stop(silentAt);
  if (vibrato) addVibrato(ctx, oscillator, { cents: vibrato, startsAt, silentAt });
}

function addVibrato(
  ctx: BaseAudioContext,
  oscillator: OscillatorNode,
  { cents, startsAt, silentAt }: { cents: number; startsAt: number; silentAt: number },
) {
  const wobble = ctx.createOscillator();
  wobble.frequency.value = VIBRATO.hertz;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, startsAt + VIBRATO.delay);
  depth.gain.linearRampToValueAtTime(cents, startsAt + VIBRATO.delay + VIBRATO.rise);
  wobble.connect(depth).connect(oscillator.detune);
  wobble.start(startsAt);
  wobble.stop(silentAt);
}

interface DrumOutlet {
  ctx: BaseAudioContext;
  noise: AudioBuffer;
  output: AudioNode;
}

function playDrum({ ctx, noise, output }: DrumOutlet, { key, startsAt }: Note<ConsoleVoice>, volume: number) {
  const drum = DRUMS[key];
  if (!drum) throw new Error(`Not a drum: ${key}`);
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = drum.filter;
  filter.frequency.value = drum.hertz;
  const envelope = ctx.createGain();
  const peak = volume * drum.volume;
  envelope.gain.setValueAtTime(peak * SILENCE, startsAt);
  envelope.gain.exponentialRampToValueAtTime(peak, startsAt + drum.attack);
  envelope.gain.exponentialRampToValueAtTime(peak * SILENCE, startsAt + drum.attack + drum.seconds);
  source.connect(filter).connect(envelope).connect(output);
  source.start(startsAt);
  source.stop(startsAt + drum.attack + drum.seconds);
}

function createSpeaker(ctx: BaseAudioContext, output: AudioNode, echoDelay: number) {
  const dry = ctx.createBiquadFilter();
  dry.type = 'lowpass';
  dry.frequency.value = ROUNDING.hertz;
  dry.Q.value = ROUNDING.resonance;
  dry.connect(output);

  const echoed = ctx.createGain();
  echoed.connect(dry);
  const delay = ctx.createDelay();
  delay.delayTime.value = echoDelay;
  const feedback = ctx.createGain();
  feedback.gain.value = ECHO.feedback;
  const distance = ctx.createBiquadFilter();
  distance.type = 'lowpass';
  distance.frequency.value = ECHO.hertz;
  const echo = ctx.createGain();
  echo.gain.value = ECHO.volume;
  echoed.connect(delay).connect(distance).connect(feedback).connect(delay);
  distance.connect(echo).connect(dry);
  return { dry, echoed };
}

function createSquareWave(ctx: BaseAudioContext, duty: number): PeriodicWave {
  return createWave(ctx, (harmonic) => (SQUARE_WAVE_STRENGTH / harmonic) * Math.sin(harmonic * Math.PI * duty));
}

function createSoftWave(ctx: BaseAudioContext): PeriodicWave {
  const { harmonics, volume, slope } = SOFT_WAVE;
  return createWave(ctx, (harmonic) => (harmonic > harmonics ? 0 : volume / harmonic ** slope));
}

function createWave(ctx: BaseAudioContext, volumeOf: (harmonic: number) => number): PeriodicWave {
  const real = new Float32Array(HARMONICS);
  for (let harmonic = 1; harmonic < HARMONICS; harmonic += 1) real[harmonic] = volumeOf(harmonic);
  return ctx.createPeriodicWave(real, new Float32Array(HARMONICS), { disableNormalization: true });
}

/** The noise of the console: a register of 15 bits that shifts, and feeds itself. */
function createNoise(ctx: BaseAudioContext): AudioBuffer {
  const length = (1 << NOISE_BITS) - 1;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let register = length;
  for (let index = 0; index < length; index += 1) {
    const bit = (register ^ (register >> 1)) & 1;
    register = (register >> 1) | (bit << (NOISE_BITS - 1));
    samples[index] = register & 1 ? 1 : -1;
  }
  return buffer;
}
