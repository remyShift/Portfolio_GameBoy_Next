import { beforeEach, describe, expect, it } from 'vitest';
import { createVolumeSetting, type VolumeSetting } from '@/lib/volumeSetting';
import { createVolumeWheel, LOUDEST_NOTCH, type VolumeWheel } from './volumeWheel';

describe('the volume wheel', () => {
  let music: VolumeSetting;
  let sounds: VolumeSetting;
  let wheel: VolumeWheel;

  beforeEach(() => {
    localStorage.clear();
    music = createVolumeSetting({ storageKey: 'music', defaultVolume: 0.6 });
    sounds = createVolumeSetting({ storageKey: 'sounds', defaultVolume: 1 });
    wheel = createVolumeWheel({ music, sounds });
  });

  it('stands where the louder of the two is', () => {
    expect(wheel.notch.get()).toBe(LOUDEST_NOTCH);

    sounds.setVolume(0.2);
    expect(wheel.notch.get()).toBe(LOUDEST_NOTCH * 0.6);
  });

  it('turns both down together, and keeps the balance between them', () => {
    wheel.turnTo(LOUDEST_NOTCH / 2);

    expect(sounds.getVolume()).toBeCloseTo(0.5);
    expect(music.getVolume()).toBeCloseTo(0.3);
    expect(wheel.notch.get()).toBe(LOUDEST_NOTCH / 2);
  });

  it('silences both, then finds their balance again', () => {
    wheel.turnTo(0);
    expect(music.getVolume()).toBe(0);
    expect(sounds.getVolume()).toBe(0);

    wheel.turnTo(LOUDEST_NOTCH);
    expect(music.getVolume()).toBeCloseTo(0.6);
    expect(sounds.getVolume()).toBeCloseTo(1);
  });

  it('gives back the balance of the site to a visitor who left in silence', () => {
    music.setVolume(0);
    sounds.setVolume(0);

    createVolumeWheel({ music, sounds }).turnTo(LOUDEST_NOTCH / 2);

    expect(sounds.getVolume()).toBeCloseTo(0.5);
    expect(music.getVolume()).toBeCloseTo(0.3);
  });

  it('stops at its ends, and between them only on a notch', () => {
    wheel.turnTo(-3);
    expect(wheel.notch.get()).toBe(0);

    wheel.turnTo(LOUDEST_NOTCH + 3);
    expect(sounds.getVolume()).toBe(1);
    expect(music.getVolume()).toBeCloseTo(0.6);

    wheel.turnTo(4.4);
    expect(sounds.getVolume()).toBeCloseTo(0.4);
  });

  it('tells when either volume changes, even from elsewhere', () => {
    let changes = 0;
    const stopListening = wheel.notch.subscribe(() => {
      changes += 1;
    });

    music.setVolume(0.1);
    sounds.setVolume(0.1);
    stopListening();
    sounds.setVolume(0.5);

    expect(changes).toBe(2);
  });
});
