import type { SwitchSetting } from '@/lib/switchSetting';
import { createObservable, type Observed } from '@/scene/observable';

/** Paused, it goes on from where it was. Silent, it begins again. */
export type MusicState = 'silent' | 'playing' | 'paused';

export interface Music {
  state: Observed<MusicState>;
  isOn: () => boolean;
  switchTo: (isOn: boolean) => void;
  /** The portfolio shows up. It starts by itself only where the visitor already pressed something. */
  enter: (page: { isAudioUnlocked: boolean; isHidden: boolean }) => void;
  /** To call from what the visitor does: a browser plays nothing before. */
  start: () => void;
  stop: () => void;
  /** The visitor looks at another tab, or locks the phone. */
  leave: () => void;
  comeBack: () => void;
}

/** Whether the music plays. `choice` is what the visitor wants, from one visit to the next. */
export function createMusic(choice: SwitchSetting): Music {
  const state = createObservable<MusicState>('silent');
  let isStarted = false;
  let isAway = false;

  const update = () => {
    if (!isStarted || !choice.isOn()) return state.set('silent');
    state.set(isAway ? 'paused' : 'playing');
  };

  return {
    state,
    isOn: choice.isOn,
    switchTo: (isOn) => {
      choice.switchTo(isOn);
      update();
    },
    enter: ({ isAudioUnlocked, isHidden }) => {
      isStarted = isAudioUnlocked;
      isAway = isHidden;
      update();
    },
    start: () => {
      isStarted = true;
      update();
    },
    stop: () => {
      isStarted = false;
      update();
    },
    leave: () => {
      isAway = true;
      update();
    },
    comeBack: () => {
      isAway = false;
      update();
    },
  };
}
