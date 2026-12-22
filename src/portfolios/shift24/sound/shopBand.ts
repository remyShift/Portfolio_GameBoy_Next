import type { Note } from '@/lib/music/loop';
import { frequencyOf } from '@/lib/music/pitch';
import type { Band } from '@/lib/music/tunePlayer';
import type { ShopVoice } from './nightShift';

/** What is struck does not sound the same at first and once it rings. */
interface Struck {
  first: number;
  then: number;
}

/** A string that a finger plucks: bright at first, then dull and quiet. */
interface PluckedString {
  volume: number;
  /** How long it takes to lose most of its volume, in seconds. */
  decay: number;
  /** How many harmonics are heard, when it is plucked and once it rings. */
  brightness: Struck;
  /** How much the left hand shakes a string that is held, in hundredths of a semitone. */
  shake: number;
}

const STRINGS: Record<Exclude<ShopVoice, 'drum'>, PluckedString> = {
  melody: { volume: 0.34, decay: 0.75, brightness: { first: 9, then: 2 }, shake: 22 },
  strings: { volume: 0.13, decay: 0.5, brightness: { first: 5, then: 1.5 }, shake: 0 },
  bass: { volume: 0.26, decay: 1.3, brightness: { first: 3, then: 1.2 }, shake: 0 },
};

/** Both sides of the hourglass drum: the palm on the large one, a thin stick on the other. */
const DRUM: Record<string, { hertz: Struck; volume: number; lasts: number }> = {
  kung: { hertz: { first: 190, then: 95 }, volume: 0.3, lasts: 0.22 },
  deok: { hertz: { first: 900, then: 620 }, volume: 0.05, lasts: 0.05 },
};

const ATTACK = 0.004;
// A string pulled by a finger starts a little too high.
const PULL = { cents: 28, seconds: 0.03 };
const SHAKE = { hertz: 5.2, after: 0.35, rise: 0.3 };
const LONG_ENOUGH_TO_SHAKE = 0.8;
// After this many times its decay, nothing is left to hear of a string.
const DECAYS_TO_SILENCE = 5;
// Why: an exponential ramp never reaches zero.
const SILENCE = 0.0001;

/** Plays the voices of the shop into `output`. */
export function createShopBand(ctx: BaseAudioContext, output: AudioNode): Band<ShopVoice> {
  return {
    play: ({ voice, ...note }) => {
      if (voice === 'drum') return beat({ ctx, output }, note);
      pluck({ ctx, output }, note, STRINGS[voice]);
    },
  };
}

interface Outlet {
  ctx: BaseAudioContext;
  output: AudioNode;
}

type Played = Omit<Note<ShopVoice>, 'voice'>;

function pluck({ ctx, output }: Outlet, { key, startsAt, seconds }: Played, plucked: PluckedString) {
  const { volume, decay, brightness, shake } = plucked;
  const hertz = frequencyOf(key);
  const silentAt = startsAt + decay * DECAYS_TO_SILENCE;

  const vibration = ctx.createOscillator();
  vibration.type = 'sawtooth';
  vibration.frequency.value = hertz;
  vibration.detune.setValueAtTime(PULL.cents, startsAt);
  vibration.detune.linearRampToValueAtTime(0, startsAt + PULL.seconds);
  const wood = ctx.createBiquadFilter();
  wood.type = 'lowpass';
  wood.frequency.setValueAtTime(hertz * brightness.first, startsAt);
  wood.frequency.setTargetAtTime(hertz * brightness.then, startsAt + ATTACK, decay / DECAYS_TO_SILENCE);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, startsAt);
  envelope.gain.linearRampToValueAtTime(volume, startsAt + ATTACK);
  envelope.gain.setTargetAtTime(0, startsAt + ATTACK, decay);

  vibration.connect(wood).connect(envelope).connect(output);
  vibration.start(startsAt);
  vibration.stop(silentAt);
  if (shake > 0 && seconds >= LONG_ENOUGH_TO_SHAKE) shakeString(ctx, vibration, { cents: shake, startsAt, silentAt });
}

function shakeString(
  ctx: BaseAudioContext,
  vibration: OscillatorNode,
  { cents, startsAt, silentAt }: { cents: number; startsAt: number; silentAt: number },
) {
  const hand = ctx.createOscillator();
  hand.frequency.value = SHAKE.hertz;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, startsAt + SHAKE.after);
  depth.gain.linearRampToValueAtTime(cents, startsAt + SHAKE.after + SHAKE.rise);
  hand.connect(depth).connect(vibration.detune);
  hand.start(startsAt);
  hand.stop(silentAt);
}

function beat({ ctx, output }: Outlet, { key, startsAt }: Played) {
  const side = DRUM[key];
  if (!side) throw new Error(`Not a side of the drum: ${key}`);
  const skin = ctx.createOscillator();
  skin.type = 'triangle';
  skin.frequency.setValueAtTime(side.hertz.first, startsAt);
  skin.frequency.exponentialRampToValueAtTime(side.hertz.then, startsAt + side.lasts);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(SILENCE, startsAt);
  envelope.gain.exponentialRampToValueAtTime(side.volume, startsAt + ATTACK);
  envelope.gain.exponentialRampToValueAtTime(SILENCE, startsAt + side.lasts);
  skin.connect(envelope).connect(output);
  skin.start(startsAt);
  skin.stop(startsAt + side.lasts);
}
