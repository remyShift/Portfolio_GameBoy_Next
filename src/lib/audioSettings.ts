import { createVolumeSetting } from './volumeSetting';

// No portfolio plays music yet: the volume wheel already turns it, together with the sounds.
export const musicVolume = createVolumeSetting({
  storageKey: 'audio-music-volume',
  defaultVolume: 0.6,
});

export const uiVolume = createVolumeSetting({
  storageKey: 'audio-ui-volume',
  defaultVolume: 1,
});
