import { uiVolume } from './audioSettings';

const BUTTON_BLIP_BASE_GAIN = 0.06;

// Why: the decay stops at a share of the first gain, so that the sound keeps its shape at any volume.
const DECAY_FLOOR_RATIO = 0.01;

// Why: a sound scheduled in the block that is already being rendered (128 frames) starts with a click.
const SCHEDULE_LEAD_SECONDS = 0.02;

let sharedContext: AudioContext | undefined;

type NavigatorWithAudioSession = Navigator & {
  audioSession?: { type: string };
};

// Why: nobody asked the site for music. On iOS, "ambient" plays along with what the visitor already listens to, and obeys
// the silent switch, where "playback" would cut the one and ignore the other. The price: no sound at all on a phone
// switched to silent. It only counts when it is declared before the context is created.
function declareAmbientSession(): void {
  const audioSession = (navigator as NavigatorWithAudioSession).audioSession;
  if (audioSession) audioSession.type = 'ambient';
}

// Why: iOS only opens the output at the first render. A silent buffer triggers it, or the first sound comes late.
function warmUpOutput(ctx: AudioContext): void {
  const silentTick = ctx.createBufferSource();
  silentTick.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  silentTick.connect(ctx.destination);
  silentTick.start();
}

/**
 * To call from what the visitor does, never before: on iOS, a context created outside a gesture stays mute, and the
 * next gesture does not wake it up.
 */
export function unlockAudioContext(): AudioContext {
  declareAmbientSession();
  const isFirstGesture = sharedContext === undefined;
  sharedContext ??= new AudioContext();
  // Why: resume() has to leave at once from the handler: after an await, WebKit no longer sees a gesture. Its promise
  // sometimes never settles, so nothing waits for it: the sounds already scheduled start when the context does.
  // Called even on a running context, which may have just been asked to pause.
  void sharedContext.resume().catch(() => undefined);
  if (isFirstGesture) warmUpOutput(sharedContext);
  return sharedContext;
}

/** Whether the visitor already did something that lets the page play sounds. */
export function isAudioUnlocked(): boolean {
  return sharedContext !== undefined;
}

/** Stops the clock too: what is scheduled waits for the context to be unlocked again. */
export function pauseAudioContext(): void {
  void sharedContext?.suspend().catch(() => undefined);
}

export function playButtonBlip(ctx: AudioContext): void {
  const volume = uiVolume.getVolume();
  if (volume <= 0) return;
  try {
    const startAt = ctx.currentTime + SCHEDULE_LEAD_SECONDS;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    // Why: the speaker of a phone loses 20 to 30 dB under 700 Hz or so, where this sound would not be heard.
    osc.frequency.setValueAtTime(1200, startAt);
    osc.frequency.exponentialRampToValueAtTime(820, startAt + 0.03);
    const peak = BUTTON_BLIP_BASE_GAIN * volume;
    gain.gain.setValueAtTime(peak, startAt);
    gain.gain.exponentialRampToValueAtTime(peak * DECAY_FLOOR_RATIO, startAt + 0.035);
    osc.start(startAt);
    osc.stop(startAt + 0.04);
  } catch {
    // ignore
  }
}
