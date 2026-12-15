import { createVolumeSetting } from './volumeSetting';

export const UI_VOLUME_STORAGE_KEY = 'audio-ui-volume';
// Why: position sur l'échelle 0-1 (= niveau 3/5 du réglage), pas un gain :
// le volume global se règle via MUSIC_MAX_GAIN dans musicPlayer.ts
const DEFAULT_MUSIC_VOLUME = 0.6;
export const DEFAULT_UI_VOLUME = 1;

export const musicVolume = createVolumeSetting({
  storageKey: 'audio-music-volume',
  defaultVolume: DEFAULT_MUSIC_VOLUME,
});

export const uiVolume = createVolumeSetting({
  storageKey: UI_VOLUME_STORAGE_KEY,
  defaultVolume: DEFAULT_UI_VOLUME,
});
