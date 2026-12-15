import { musicVolume, uiVolume } from '@/lib/audioSettings';
import { createObservable, type Observable } from '@/scene/observable';
import { type Buttons, createButtons } from './buttons';
import { SCREEN_AT_START, type ScreenState, screenAfter } from './screen';
import { createMountain, type Mountain } from './mountain/mountain';
import type { MountainCopy } from './mountain/copy';
import { createVolumeWheel, type VolumeWheel } from './volumeWheel';

export type TouchZone = 'dpad' | 'a' | 'b' | 'start' | 'select' | 'light' | 'volumeWheel';

/** In pixels, from the top left corner of the scene. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Nothing for a button out of the view: it could take the focus, and nobody would see where it went. */
export type TouchZones = Record<TouchZone, Box | null>;

/** What the console knows, shared by the scene that draws it and by the controls laid over it. */
export interface GameBoy {
  buttons: Buttons;
  screen: Observable<ScreenState>;
  /** Whether the visitor can see the screen: a closed lid hides it. */
  isScreenInSight: Observable<boolean>;
  mountain: Mountain;
  copy: MountainCopy;
  volumeWheel: VolumeWheel;
  /** Where each button can be touched. Nowhere when they are out of reach. */
  touchZones: Observable<TouchZones | null>;
  /** Whether the console stands still to be played. On the way there, a finger on a button may be scrolling. */
  isReadyToPlay: Observable<boolean>;
  /** Not before the console is there to answer the scroll. */
  isInvitingToScroll: Observable<boolean>;
}

export function createGameBoy(copy: MountainCopy): GameBoy {
  const buttons = createButtons();
  const screen = createObservable(SCREEN_AT_START);
  const mountain = createMountain((place) => copy.entries[place].pages.length);
  buttons.onPress((press) => {
    if (screen.get().isLit) mountain.press(press);
    screen.set(screenAfter(screen.get(), press.button));
  });

  return {
    buttons,
    screen,
    isScreenInSight: createObservable(false),
    mountain,
    copy,
    volumeWheel: createVolumeWheel({ music: musicVolume, sounds: uiVolume }),
    touchZones: createObservable<TouchZones | null>(null),
    isReadyToPlay: createObservable(false),
    isInvitingToScroll: createObservable(false),
  };
}
