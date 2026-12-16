import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy } from '../floorCopy';
import { FLOORS } from '../looks';
import type { Tour } from '../tour';

interface FloorPanelProps {
  tour: Tour;
  floors: FloorsCopy;
  label: string;
}

/** The panel of a lift: a button for each floor, the lowest at the bottom. */
export default function FloorPanel({ tour, floors, label }: FloorPanelProps) {
  const current = useObservable(tour.floor);

  return (
    <nav
      aria-label={label}
      className="border-ink pointer-events-auto flex flex-wrap-reverse border-4 bg-white portrait:w-full portrait:max-w-md landscape:w-28"
    >
      {FLOORS.map((floor, number) => (
        <button
          key={floor}
          type="button"
          aria-label={floors[floor].fullName}
          aria-current={floor === current ? 'location' : undefined}
          className="focus-visible:outline-ink aria-[current]:bg-ink h-12 cursor-pointer touch-manipulation text-2xl select-none focus-visible:outline-4 focus-visible:-outline-offset-4 aria-[current]:text-white aria-[current]:focus-visible:outline-white portrait:w-1/5 landscape:w-1/2"
          onClick={() => tour.goTo(floor)}
        >
          {number}
        </button>
      ))}
    </nav>
  );
}
