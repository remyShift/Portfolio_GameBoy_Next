import { readStored, store } from './browserStorage';

interface SwitchSettingOptions {
  storageKey: string;
  isOnByDefault: boolean;
}

export interface SwitchSetting {
  isOn: () => boolean;
  switchTo: (isOn: boolean) => void;
}

const ON = 'on';
const OFF = 'off';

export function createSwitchSetting({ storageKey, isOnByDefault }: SwitchSettingOptions): SwitchSetting {
  let current: boolean | null = null;

  return {
    isOn: () => {
      current ??= readSwitch(storageKey) ?? isOnByDefault;
      return current;
    },
    switchTo: (isOn) => {
      current = isOn;
      store('localStorage', storageKey, isOn ? ON : OFF);
    },
  };
}

function readSwitch(storageKey: string): boolean | null {
  const stored = readStored('localStorage', storageKey);
  return stored === ON || stored === OFF ? stored === ON : null;
}
