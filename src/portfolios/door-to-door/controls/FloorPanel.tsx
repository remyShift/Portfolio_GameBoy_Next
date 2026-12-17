import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy, StageLabels } from '../floorCopy';
import { FLOORS } from '../looks';
import type { Tour } from '../tour';
import LanguageLink from './LanguageLink';
import WheelLink from './WheelLink';

interface FloorPanelProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'panel' | 'otherLanguage' | 'wheel'>;
}

const PRESSED =
  'focus-visible:outline-ink h-12 cursor-pointer touch-manipulation select-none focus-visible:outline-4 focus-visible:-outline-offset-4';

/** The panel of a lift, on a screen with room for it: a button for each floor, the lowest at the bottom. */
export default function FloorPanel({ tour, floors, labels }: FloorPanelProps) {
  const current = useObservable(tour.floor);

  return (
    <div className="border-ink wide:block pointer-events-auto hidden w-32 border-4 bg-white">
      <nav aria-label={labels.panel} className="flex flex-wrap-reverse">
        {FLOORS.map((floor, number) => (
          <button
            key={floor}
            type="button"
            aria-label={floors[floor].fullName}
            aria-current={floor === current ? 'location' : undefined}
            className={`${PRESSED} aria-[current]:bg-ink w-1/2 text-2xl aria-[current]:text-white aria-[current]:focus-visible:outline-white`}
            onClick={() => tour.goTo(floor)}
          >
            {number}
          </button>
        ))}
      </nav>
      <LanguageLink
        label={labels.otherLanguage}
        className={`${PRESSED} border-ink block content-center border-t-4 text-center`}
      />
      <WheelLink
        label={labels.wheel}
        className={`${PRESSED} border-ink flex items-center justify-center gap-2 border-t-4 px-4 leading-tight text-balance`}
      />
    </div>
  );
}
