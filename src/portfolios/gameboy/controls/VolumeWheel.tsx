import { type PointerEvent, useRef } from 'react';
import { playNavClickBlip, unlockAudioContext } from '@/lib/retroAudio';
import { useObservable } from '@/scene/useObservable';
import { LOUDEST_NOTCH, type VolumeWheel as Wheel } from '../volumeWheel';
import { HELD, TOUCH_ZONE } from './styles';
import { WITHOUT_FOCUS_NOR_MENU } from './usePointerPress';

// A thumb goes from silence to the loudest without leaving the console.
const PIXELS_PER_NOTCH = 12;
const PERCENT_PER_NOTCH = 100 / LOUDEST_NOTCH;

interface VolumeWheelProps {
  wheel: Wheel;
  label: string;
  style: React.CSSProperties;
}

/** Turned up and down by a finger, and a slider for the keyboard and the screen readers. */
export default function VolumeWheel({ wheel, label, style }: VolumeWheelProps) {
  const notch = useObservable(wheel.notch);
  const gripRef = useRef({ y: 0, notch: 0 });

  const turnTo = (nextNotch: number) => {
    const before = wheel.notch.get();
    wheel.turnTo(nextNotch);
    if (wheel.notch.get() !== before) playNavClickBlip(unlockAudioContext());
  };
  const grip = ({ button, currentTarget, pointerId, clientY }: PointerEvent<HTMLElement>) => {
    if (button !== 0) return;
    currentTarget.setPointerCapture(pointerId);
    gripRef.current = { y: clientY, notch: wheel.notch.get() };
  };
  const turn = ({ currentTarget, pointerId, clientY }: PointerEvent<HTMLElement>) => {
    if (!currentTarget.hasPointerCapture(pointerId)) return;
    turnTo(gripRef.current.notch + (gripRef.current.y - clientY) / PIXELS_PER_NOTCH);
  };

  return (
    <div
      className={`${TOUCH_ZONE} ${HELD} cursor-ns-resize has-focus-visible:ring-2 has-focus-visible:ring-[#fff4e6] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#2b1216]`}
      style={style}
      onPointerDown={grip}
      onPointerMove={turn}
      {...WITHOUT_FOCUS_NOR_MENU}
    >
      <input
        type="range"
        min={0}
        max={LOUDEST_NOTCH}
        value={notch}
        aria-label={label}
        aria-valuetext={`${notch * PERCENT_PER_NOTCH}%`}
        className="pointer-events-none h-full w-full opacity-0"
        onChange={({ target }) => turnTo(target.valueAsNumber)}
      />
    </div>
  );
}
