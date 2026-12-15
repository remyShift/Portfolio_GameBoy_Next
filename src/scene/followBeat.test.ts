import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followBeat } from './followBeat';

const PERIOD = 100;

describe('the beat that moves a scene nobody touches', () => {
  let onBeat: ReturnType<typeof vi.fn<() => void>>;
  let lessMotion: EventTarget & { matches: boolean };

  beforeEach(() => {
    vi.useFakeTimers();
    onBeat = vi.fn<() => void>();
    lessMotion = Object.assign(new EventTarget(), { matches: false });
    // jsdom has no media queries.
    vi.stubGlobal('matchMedia', () => lessMotion);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const showTab = (state: DocumentVisibilityState) => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const changeMotion = (preference: 'less' | 'any') => {
    Object.assign(lessMotion, { matches: preference === 'less' });
    lessMotion.dispatchEvent(new Event('change'));
  };

  it('comes back regularly', () => {
    followBeat(onBeat, PERIOD);
    vi.advanceTimersByTime(PERIOD * 3);

    expect(onBeat).toHaveBeenCalledTimes(3);
  });

  it('stops while the tab is hidden, then starts again', () => {
    followBeat(onBeat, PERIOD);
    showTab('hidden');
    vi.advanceTimersByTime(PERIOD * 5);
    expect(onBeat).not.toHaveBeenCalled();

    showTab('visible');
    vi.advanceTimersByTime(PERIOD);
    expect(onBeat).toHaveBeenCalledTimes(1);
  });

  it('never comes for a visitor who prefers less motion, even if they say so later', () => {
    followBeat(onBeat, PERIOD);
    changeMotion('less');
    vi.advanceTimersByTime(PERIOD * 5);
    expect(onBeat).not.toHaveBeenCalled();

    changeMotion('any');
    vi.advanceTimersByTime(PERIOD);
    expect(onBeat).toHaveBeenCalledTimes(1);
  });

  it('ends for good when nobody follows it anymore', () => {
    const stopFollowing = followBeat(onBeat, PERIOD);
    stopFollowing();
    showTab('visible');
    vi.advanceTimersByTime(PERIOD * 5);

    expect(onBeat).not.toHaveBeenCalled();
  });
});
