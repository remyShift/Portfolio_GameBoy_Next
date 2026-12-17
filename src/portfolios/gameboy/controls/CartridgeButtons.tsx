'use client';

import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { SHOWN_PROJECTS } from '../mountain/mountainScreen';
import { FOCUS_RING, SCROLLED_OVER, TOUCH_ZONE } from './styles';
import { WITHOUT_FOCUS_NOR_MENU } from './usePointerPress';
import { usePointerTap } from './usePointerTap';

/** Real buttons, transparent, laid over the cartridges. Only a tap presses: a finger that slides scrolls the page. */
export default function CartridgeButtons({ gameBoy }: { gameBoy: GameBoy }) {
  const { cartridges, cartridgeZones } = gameBoy;
  const copy = useObservable(gameBoy.copy);
  const zones = useObservable(cartridgeZones);
  const { wanted } = useObservable(cartridges.deck);

  return (
    zones && (
      <div role="group" aria-label={copy.projects.title} className="pointer-events-none absolute inset-0 overflow-clip">
        {SHOWN_PROJECTS.map((project) => {
          const zone = zones[project];
          return (
            zone && (
              <CartridgeButton
                key={project}
                label={`${copy.signs.cartridge} ${copy.projects[project]}`}
                isPressed={wanted === project}
                style={zone}
                onPress={() => cartridges.pressCartridge(project)}
              />
            )
          );
        })}
      </div>
    )
  );
}

interface CartridgeButtonProps {
  label: string;
  isPressed: boolean;
  style: React.CSSProperties;
  onPress: () => void;
}

function CartridgeButton({ label, isPressed, style, onPress }: CartridgeButtonProps) {
  const pointerTap = usePointerTap(onPress);

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isPressed}
      className={`${TOUCH_ZONE} ${SCROLLED_OVER} ${FOCUS_RING} cursor-pointer`}
      style={style}
      {...pointerTap}
      {...WITHOUT_FOCUS_NOR_MENU}
      onClick={(event) => {
        pointerTap.onClick(event);
        // Why: 0 is a click without a pointer, from the keyboard or a screen reader.
        if (event.detail === 0) onPress();
      }}
    />
  );
}
