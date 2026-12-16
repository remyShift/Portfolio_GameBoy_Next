import { afterEach, describe, expect, it, vi } from 'vitest';
import { followContextLoss } from './followContextLoss';

function showTab(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('a canvas whose drawings the browser threw away', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is told at once to a visitor who looks at it', () => {
    const canvas = document.createElement('canvas');
    const onLoss = vi.fn();
    followContextLoss(canvas, onLoss);

    canvas.dispatchEvent(new Event('webglcontextlost'));

    expect(onLoss).toHaveBeenCalledOnce();
  });

  it('waits for the visitor to come back to the tab, and is told once', () => {
    const canvas = document.createElement('canvas');
    const onLoss = vi.fn();
    followContextLoss(canvas, onLoss);

    showTab('hidden');
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect(onLoss).not.toHaveBeenCalled();

    showTab('visible');
    showTab('hidden');
    showTab('visible');
    expect(onLoss).toHaveBeenCalledOnce();
  });

  it('says nothing to a visitor who comes back to a canvas that kept its drawings', () => {
    const onLoss = vi.fn();
    followContextLoss(document.createElement('canvas'), onLoss);

    showTab('hidden');
    showTab('visible');

    expect(onLoss).not.toHaveBeenCalled();
  });

  it('is no longer followed once the scene goes away', () => {
    const canvas = document.createElement('canvas');
    const onLoss = vi.fn();
    const stopFollowing = followContextLoss(canvas, onLoss);

    showTab('hidden');
    canvas.dispatchEvent(new Event('webglcontextlost'));
    stopFollowing();
    showTab('visible');

    expect(onLoss).not.toHaveBeenCalled();
  });
});
