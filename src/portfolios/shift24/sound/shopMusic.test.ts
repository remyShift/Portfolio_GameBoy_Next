import { beforeEach, describe, expect, it } from 'vitest';
import { createSwitchSetting, type SwitchSetting } from '@/lib/switchSetting';
import { createObservable } from '@/scene/observable';
import { createShopMusic } from './shopMusic';

const PAGE_OPENS = { isAudioUnlocked: false, isHidden: false };

describe('the music of the shop', () => {
  let choice: SwitchSetting;

  beforeEach(() => {
    localStorage.clear();
    choice = createSwitchSetting({ storageKey: 'music', isOnByDefault: true });
  });

  function openThePage() {
    const doors = { isOpen: createObservable(false), isInside: createObservable(false) };
    const music = createShopMusic(doors, choice);
    music.enter(PAGE_OPENS);
    return { music, ...doors };
  }

  it('starts with the press that opens the doors, whichever is told first', () => {
    const doorsFirst = openThePage();
    doorsFirst.isOpen.set(true);
    // Why: a browser stays mute for the whole visit when a sound is asked for outside a press.
    expect(doorsFirst.music.state.get()).toBe('silent');
    doorsFirst.music.press();
    expect(doorsFirst.music.state.get()).toBe('playing');

    const pressFirst = openThePage();
    pressFirst.music.press();
    expect(pressFirst.music.state.get()).toBe('silent');
    pressFirst.isOpen.set(true);
    expect(pressFirst.music.state.get()).toBe('playing');
  });

  it('waits for the doors on a page that already plays sounds', () => {
    const { music, isOpen } = openThePage();
    music.enter({ ...PAGE_OPENS, isAudioUnlocked: true });
    expect(music.state.get()).toBe('silent');

    isOpen.set(true);

    expect(music.state.get()).toBe('playing');
  });

  it('is silent for who switched the sound off, until they switch it on', () => {
    choice.switchTo(false);
    const { music, isOpen } = openThePage();
    isOpen.set(true);
    music.press();
    expect(music.state.get()).toBe('silent');

    music.switchTo(true);

    expect(music.state.get()).toBe('playing');
  });

  it('is faint from the street and louder inside', () => {
    const { music, isInside } = openThePage();
    const heard: number[] = [];
    music.loudness.subscribe(() => heard.push(music.loudness.getVolume()));
    const fromTheStreet = music.loudness.getVolume();
    expect(fromTheStreet).toBeGreaterThan(0);

    isInside.set(true);
    isInside.set(false);

    expect(heard[0]).toBeGreaterThan(fromTheStreet * 5);
    expect(heard[1]).toBe(fromTheStreet);
  });
});
