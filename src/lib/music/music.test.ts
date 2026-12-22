import { beforeEach, describe, expect, it } from 'vitest';
import { createSwitchSetting, type SwitchSetting } from '@/lib/switchSetting';
import { createMusic, type Music } from './music';

describe('the music of the console', () => {
  let choice: SwitchSetting;
  let music: Music;

  beforeEach(() => {
    localStorage.clear();
    choice = createSwitchSetting({ storageKey: 'music', isOnByDefault: true });
    music = createMusic(choice);
  });

  it('is silent until the visitor presses something', () => {
    expect(music.state.get()).toBe('silent');

    music.start();
    expect(music.state.get()).toBe('playing');
  });

  it('stays silent for a visitor who turned it off on an earlier visit', () => {
    choice.switchTo(false);

    music.start();

    expect(music.isOn()).toBe(false);
    expect(music.state.get()).toBe('silent');
  });

  it('stops and starts again with its switch, which is kept for the next visit', () => {
    music.start();

    music.switchTo(false);
    expect(music.state.get()).toBe('silent');
    expect(choice.isOn()).toBe(false);

    music.switchTo(true);
    expect(music.state.get()).toBe('playing');
    expect(choice.isOn()).toBe(true);
  });

  it('is paused while the visitor is away', () => {
    music.start();

    music.leave();
    expect(music.state.get()).toBe('paused');

    music.comeBack();
    expect(music.state.get()).toBe('playing');
  });

  it('does not start because a visitor who never pressed anything comes back', () => {
    music.leave();
    music.comeBack();

    expect(music.state.get()).toBe('silent');
  });

  it('stops for good when the console is gone', () => {
    music.start();

    music.stop();
    music.leave();
    music.comeBack();

    expect(music.state.get()).toBe('silent');
  });

  it('waits for a press when the console shows up on a page where nothing can be heard yet', () => {
    music.enter({ isAudioUnlocked: false, isHidden: false });

    expect(music.state.get()).toBe('silent');
  });

  it('goes on without a press in the console that a change of language builds', () => {
    music.enter({ isAudioUnlocked: true, isHidden: false });

    expect(music.state.get()).toBe('playing');
  });

  it('stays off through a change of language', () => {
    choice.switchTo(false);

    music.enter({ isAudioUnlocked: true, isHidden: false });

    expect(music.state.get()).toBe('silent');
  });

  it('waits for a visitor who left while the language was changing', () => {
    music.enter({ isAudioUnlocked: true, isHidden: true });
    expect(music.state.get()).toBe('paused');

    music.comeBack();
    expect(music.state.get()).toBe('playing');
  });
});
