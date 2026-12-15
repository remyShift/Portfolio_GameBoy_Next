import { musicVolume, uiVolume } from '@/lib/audioSettings';
import { createObservable, type Observable } from '@/scene/observable';
import { type Buttons, createButtons } from './buttons';
import { SCREEN_AT_START, type ScreenState, screenAfter } from './screen';
import { createVolumeWheel, type VolumeWheel } from './volumeWheel';

export type TouchZone = 'dpad' | 'a' | 'b' | 'start' | 'select' | 'light' | 'volumeWheel';

/** In pixels, from the top left corner of the scene. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type TouchZones = Record<TouchZone, Box>;

/** What the console knows, shared by the scene that draws it and by the controls laid over it. */
export interface GameBoy {
  buttons: Buttons;
  screen: Observable<ScreenState>;
  volumeWheel: VolumeWheel;
  /** Where each button can be touched. Nowhere when the console is not shown to be played. */
  touchZones: Observable<TouchZones | null>;
}

export function createGameBoy(): GameBoy {
  const buttons = createButtons();
  const screen = createObservable(SCREEN_AT_START);
  buttons.onPress(({ button }) => screen.set(screenAfter(screen.get(), button)));

  return {
    buttons,
    screen,
    volumeWheel: createVolumeWheel({ music: musicVolume, sounds: uiVolume }),
    touchZones: createObservable<TouchZones | null>(null),
  };
}
