import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSwitchSetting } from './switchSetting';

const STORAGE_KEY = 'test-switch';
const openSetting = (options = { isOnByDefault: true }) => createSwitchSetting({ storageKey: STORAGE_KEY, ...options });

describe('a switch setting', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it.each([true, false])('starts as it is by default: %s', (isOnByDefault) => {
    expect(openSetting({ isOnByDefault }).isOn()).toBe(isOnByDefault);
  });

  it.each([true, false])('is found again on the next visit: %s', (isOn) => {
    openSetting({ isOnByDefault: !isOn }).switchTo(isOn);
    expect(openSetting({ isOnByDefault: !isOn }).isOn()).toBe(isOn);
  });

  it('ignores a stored value that it never wrote', () => {
    localStorage.setItem(STORAGE_KEY, 'maybe');
    expect(openSetting().isOn()).toBe(true);
  });

  it('still switches for this visit when the browser refuses storage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Access is denied', 'SecurityError');
    });
    const setting = openSetting();
    setting.switchTo(false);
    expect(setting.isOn()).toBe(false);
  });
});
