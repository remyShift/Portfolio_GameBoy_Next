import type { KeyboardEvent, PointerEvent } from 'react';
import type { Steering } from '@/scene/followArrows';
import type { ControlLabels } from '../DoorToDoorStage';
import type { Tour } from '../tour';
import { INK_BUTTON } from './styles';

interface MoveButtonsProps {
  tour: Tour;
  labels: ControlLabels;
}

export default function MoveButtons({ tour, labels }: MoveButtonsProps) {
  return (
    <div className="flex gap-3">
      <WalkButton tour={tour} steering={-1} label={labels.left} sign="←" />
      <button type="button" className={`${INK_BUTTON} flex-1`} onClick={tour.ring}>
        {labels.ring}
      </button>
      <WalkButton tour={tour} steering={1} label={labels.right} sign="→" />
    </div>
  );
}

interface WalkButtonProps {
  tour: Tour;
  steering: Steering;
  label: string;
  sign: string;
}

/** Walks for as long as it is held, with a finger, the mouse or the keyboard. */
function WalkButton({ tour, steering, label, sign }: WalkButtonProps) {
  const stop = () => tour.steer(0);

  return (
    <button
      type="button"
      aria-label={label}
      className={`${INK_BUTTON} w-20 touch-none`}
      onPointerDown={(event: PointerEvent<HTMLElement>) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        tour.steer(steering);
      }}
      onLostPointerCapture={stop}
      onKeyDown={({ key }: KeyboardEvent) => {
        if (key === 'Enter' || key === ' ') tour.steer(steering);
      }}
      onKeyUp={stop}
      onBlur={stop}
      // Why: Android opens a menu under a finger that stays down.
      onContextMenu={(event) => event.preventDefault()}
    >
      {sign}
    </button>
  );
}
