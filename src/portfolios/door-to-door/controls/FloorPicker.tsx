import { useObservable } from '@/scene/useObservable';
import type { ControlLabels } from '../DoorToDoorStage';
import { FLOORS } from '../looks';
import type { Tour } from '../tour';
import { INK_BUTTON } from './styles';

interface FloorPickerProps {
  tour: Tour;
  floorNames: string[];
  labels: ControlLabels;
}

/**
 * The character climbs no further than the first and the last floor, so a button there only says that it does nothing.
 * Why: a button disabled while it has the focus drops it, and the next Tab would start from the top of the page.
 */
export default function FloorPicker({ tour, floorNames, labels }: FloorPickerProps) {
  const number = FLOORS.indexOf(useObservable(tour.floor));

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label={labels.down}
        aria-disabled={number === 0}
        className={`${INK_BUTTON} w-16`}
        onClick={tour.goDown}
      >
        ↓
      </button>
      <p role="status" className="border-ink bg-accent flex-1 border-4 py-2 text-center text-2xl">
        {number} {floorNames[number]}
      </p>
      <button
        type="button"
        aria-label={labels.up}
        aria-disabled={number === FLOORS.length - 1}
        className={`${INK_BUTTON} w-16`}
        onClick={tour.goUp}
      >
        ↑
      </button>
    </div>
  );
}
