'use client';

import { playNavClickBlip, unlockAudioContext } from '@/lib/retroAudio';
import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { SHOWN_PROJECTS, type ShownProject } from '../mountain/mountainScreen';
import { FOCUS_RING, SCROLLED_OVER, TOUCH_ZONE } from './styles';
import { WITHOUT_FOCUS_NOR_MENU } from './usePointerPress';

/** Real buttons, transparent, laid over the cartridges. Only a click presses: a finger that slides scrolls the page. */
export default function CartridgeButtons({ gameBoy }: { gameBoy: GameBoy }) {
  const { cartridges, cartridgeZones, copy } = gameBoy;
  const zones = useObservable(cartridgeZones);
  const { wanted } = useObservable(cartridges.deck);
  const press = (project: ShownProject) => {
    playNavClickBlip(unlockAudioContext());
    cartridges.pressCartridge(project);
  };

  return (
    zones && (
      <div role="group" aria-label={copy.projects.title} className="pointer-events-none absolute inset-0 overflow-clip">
        {SHOWN_PROJECTS.map(
          (project) =>
            zones[project] && (
              <button
                key={project}
                type="button"
                aria-label={`${copy.signs.cartridge} ${copy.projects[project]}`}
                aria-pressed={wanted === project}
                className={`${TOUCH_ZONE} ${SCROLLED_OVER} ${FOCUS_RING} cursor-pointer`}
                style={zones[project]}
                {...WITHOUT_FOCUS_NOR_MENU}
                onClick={() => press(project)}
              />
            ),
        )}
      </div>
    )
  );
}
