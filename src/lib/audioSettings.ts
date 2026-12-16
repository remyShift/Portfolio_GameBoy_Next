import { createSwitchSetting } from './switchSetting';
import { createVolumeSetting } from './volumeSetting';

export const musicVolume = createVolumeSetting({
  storageKey: 'audio-music-volume',
  defaultVolume: 0.6,
});

export const uiVolume = createVolumeSetting({
  storageKey: 'audio-ui-volume',
  defaultVolume: 1,
});

export const musicSwitch = createSwitchSetting({
  storageKey: 'audio-music-on',
  isOnByDefault: true,
});
