import { musicSwitch, musicVolume, uiVolume } from '@/lib/audioSettings';
import { createMusic, type Music } from '@/lib/music/music';
import { PROJECTS } from '@/content/facts';
import { createObservable, type Observable, type Observed } from '@/scene/observable';
import { type Buttons, createButtons, type Press } from './buttons';
import { type Cartridges, createCartridges } from './cartridges/cartridges';
import { SCREEN_AT_START, type ScreenState, screenAfter } from './screen';
import { createMountain, type Mountain } from './mountain/mountain';
import type { MountainCopy } from './mountain/copy';
import type { ShownProject } from './mountain/mountainScreen';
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

/** Nothing for the one in the slot of a console that is turned away. */
export type CartridgeZones = Record<ShownProject, Box | null>;

/** What the console knows, shared by the scene that draws it and by the controls laid over it. */
export interface GameBoy {
  buttons: Buttons;
  screen: Observable<ScreenState>;
  /** Whether the visitor can see the screen: a closed lid hides it. */
  isScreenInSight: Observable<boolean>;
  mountain: Mountain;
  cartridges: Cartridges;
  /** Every word that its screen shows, in the language of the visitor. */
  copy: Observed<MountainCopy>;
  /** The same words in another language, where the visitor is. */
  translate: (copy: MountainCopy) => void;
  music: Music;
  volumeWheel: VolumeWheel;
  /** Where each button can be touched. Nowhere when they are out of reach. */
  touchZones: Observable<TouchZones | null>;
  /** Where each cartridge can be pressed. Nowhere when they are out of the view. */
  cartridgeZones: Observable<CartridgeZones | null>;
  /** Whether the console stands still to be played. On the way there, a finger on a button may be scrolling. */
  isReadyToPlay: Observable<boolean>;
  /** Not before the console is there to answer the scroll. */
  isInvitingToScroll: Observable<boolean>;
}

export function createGameBoy(copyAtStart: MountainCopy): GameBoy {
  const copy = createObservable(copyAtStart);
  const buttons = createButtons();
  const screen = createObservable(SCREEN_AT_START);
  const music = createMusic(musicSwitch);
  const mountain = createMountain({
    pageCount: (place) => copy.get().entries[place].pages.length,
    isMusicOn: music.isOn,
  });
  const cartridges = createCartridges((project) => ({
    pageCount: copy.get().cartridges[project].length,
    hasLink: PROJECTS[project].link !== undefined,
  }));
  buttons.onPress((press) => {
    if (screen.get().isLit) pressOnScreen(press, { mountain, cartridges });
    screen.set(screenAfter(screen.get(), press.button));
    music.start();
  });
  mountain.onRequest((request) => {
    if (request.kind === 'open-project') cartridges.pressCartridge(request.project);
    if (request.kind === 'switch-music') music.switchTo(request.isOn);
  });
  lightUpForProjects({ cartridges, screen });

  return {
    buttons,
    screen,
    ...createSight(),
    mountain,
    cartridges,
    copy,
    translate: (translated) => {
      copy.set(translated);
      for (const read of [mountain, cartridges]) read.stayWithinPages();
    },
    music,
    volumeWheel: createVolumeWheel({ music: musicVolume, sounds: uiVolume }),
  };
}

/** Why: a visitor who turned the light off would see nothing of the project they asked for. They can still turn it off then. */
function lightUpForProjects({ cartridges, screen }: Pick<GameBoy, 'cartridges' | 'screen'>) {
  let shown: ShownProject | undefined;
  cartridges.screen.subscribe(() => {
    const project = cartridges.screen.get()?.project;
    if (project && project !== shown) screen.set({ ...screen.get(), isLit: true });
    shown = project;
  });
}

type Sight = Pick<
  GameBoy,
  'isScreenInSight' | 'touchZones' | 'cartridgeZones' | 'isReadyToPlay' | 'isInvitingToScroll'
>;

/** What the scene tells of what it shows: nothing until it is there. */
function createSight(): Sight {
  return {
    isScreenInSight: createObservable(false),
    touchZones: createObservable<TouchZones | null>(null),
    cartridgeZones: createObservable<CartridgeZones | null>(null),
    isReadyToPlay: createObservable(false),
    isInvitingToScroll: createObservable(false),
  };
}

/** The cartridge in the slot, or on its way there, takes the buttons. Start leaves it for the menu. */
function pressOnScreen(press: Press, { mountain, cartridges }: Pick<GameBoy, 'mountain' | 'cartridges'>) {
  const isCartridgeAsked = cartridges.deck.get().wanted !== null;
  if (isCartridgeAsked && press.button !== 'start') return cartridges.pressButton(press);
  cartridges.eject();
  mountain.press(press);
}
