import { useState } from 'react';
import { useObservable } from '@/scene/useObservable';
import { useShopMusic } from '../sound/useShopMusic';
import { useSoundUnlock } from '../sound/useSoundUnlock';
import type { Tour } from '../tour';
import { LABEL } from './styles';

/** Silences the shop, or lets it be heard. Comes with the scene: without it there is nothing to hear. */
export default function SoundSwitch({ tour, label }: { tour: Tour; label: string }) {
  return useObservable(tour.isDrawn) && <Switch tour={tour} label={label} />;
}

function Switch({ tour, label }: { tour: Tour; label: string }) {
  const music = useShopMusic(tour);
  const [isOn, setIsOn] = useState(music.isOn);
  useSoundUnlock();
  const toggle = () => {
    music.switchTo(!isOn);
    setIsOn(!isOn);
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      onClick={toggle}
      className={`${LABEL} cursor-pointer`}
    >
      <Loudspeaker isOn={isOn} />
    </button>
  );
}

function Loudspeaker({ isOn }: { isOn: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="stroke-ink size-6 fill-none stroke-2" strokeLinecap="round">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" className="fill-ink" strokeLinejoin="round" />
      <path d={isOn ? 'M15.5 9.5a3.5 3.5 0 0 1 0 5M18 6.5a7.5 7.5 0 0 1 0 11' : 'm16 9.5 5 5m0-5-5 5'} />
    </svg>
  );
}
