import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVolumeSetting } from './volumeSetting';

const STORAGE_KEY = 'test-volume';
const openSetting = () => createVolumeSetting({ storageKey: STORAGE_KEY, defaultVolume: 0.6 });

describe('a volume setting', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts at its default volume', () => {
    expect(openSetting().getVolume()).toBe(0.6);
  });

  it('is found again on the next visit', () => {
    openSetting().setVolume(0.2);
    expect(openSetting().getVolume()).toBe(0.2);
  });

  it.each([
    ['above the maximum', 3, 1],
    ['below zero', -1, 0],
  ])('keeps a volume %s within bounds', (_case, asked, kept) => {
    const setting = openSetting();
    setting.setVolume(asked);
    expect(setting.getVolume()).toBe(kept);
  });

  it.each(['', '  ', 'fort', 'NaN'])('ignores a stored value that is not a volume: "%s"', (stored) => {
    localStorage.setItem(STORAGE_KEY, stored);
    expect(openSetting().getVolume()).toBe(0.6);
  });

  it('brings a stored value back within bounds', () => {
    localStorage.setItem(STORAGE_KEY, '12');
    expect(openSetting().getVolume()).toBe(1);
  });

  describe('muted then unmuted', () => {
    it('is silent, then back at the volume it had', () => {
      const setting = openSetting();
      setting.setVolume(0.4);
      setting.toggleMute();
      expect(setting.getVolume()).toBe(0);
      setting.toggleMute();
      expect(setting.getVolume()).toBe(0.4);
    });

    it('goes back to the default when the visit started silent', () => {
      localStorage.setItem(STORAGE_KEY, '0');
      const setting = openSetting();
      setting.toggleMute();
      expect(setting.getVolume()).toBe(0.6);
    });

    it('goes back to the last volume heard when it was turned down to zero by hand', () => {
      const setting = openSetting();
      setting.setVolume(0.8);
      setting.setVolume(0);
      setting.toggleMute();
      expect(setting.getVolume()).toBe(0.8);
    });
  });

  it('tells its listeners about each change, until they leave', () => {
    const setting = openSetting();
    const listener = vi.fn();
    const leave = setting.subscribe(listener);
    setting.setVolume(0.2);
    setting.toggleMute();
    leave();
    setting.setVolume(1);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  describe('when the browser refuses storage', () => {
    beforeEach(() => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Access is denied', 'SecurityError');
      });
    });

    it('starts at its default volume', () => {
      expect(openSetting().getVolume()).toBe(0.6);
    });

    it('still changes for this visit, and says so', () => {
      const setting = openSetting();
      const listener = vi.fn();
      setting.subscribe(listener);
      setting.setVolume(0.2);
      expect(setting.getVolume()).toBe(0.2);
      expect(listener).toHaveBeenCalledOnce();
    });
  });
});
