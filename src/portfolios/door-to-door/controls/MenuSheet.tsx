import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy, StageLabels } from '../floorCopy';
import { type Floor, FLOORS } from '../looks';
import type { Tour } from '../tour';
import LanguageLink from './LanguageLink';
import Leaflet from './Leaflet';
import WheelLink from './WheelLink';

interface MenuSheetProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'otherLanguage' | 'wheel'>;
  isOpen: boolean;
}

const FLOORS_ON_A_PART = 2;
/** From the top of the building. Two floors hold between two creases: side by side on a phone that lies down. */
const PARTS_OF_FLOORS = Array.from({ length: FLOORS.length / FLOORS_ON_A_PART }, (_, part) =>
  FLOORS.toReversed().slice(part * FLOORS_ON_A_PART, (part + 1) * FLOORS_ON_A_PART),
);

// As high as a finger needs, or a little less for the whole sheet to hold on a small phone.
const ROW =
  'flex h-[clamp(2.5rem,(100dvh-5rem)/var(--rows),3rem)] w-full cursor-pointer touch-manipulation items-center gap-3 px-3 text-2xl select-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ink';

/** Where the menu leads: the floors, the lowest at the bottom like in a lift, then the other language and the other portfolios. */
export default function MenuSheet({ tour, floors, labels, isOpen }: MenuSheetProps) {
  const current = useObservable(tour.floor);
  const buttonTo = (floor: Floor) => (
    <button
      key={floor}
      type="button"
      aria-label={floors[floor].fullName}
      aria-current={floor === current ? 'location' : undefined}
      className={`${ROW} aria-[current]:bg-ink aria-[current]:text-white aria-[current]:focus-visible:outline-white`}
      onClick={() => tour.goTo(floor)}
    >
      <span className="w-4 text-center">{FLOORS.indexOf(floor)}</span>
      <span>{floors[floor].name}</span>
    </button>
  );

  return (
    <div className="w-56 [--rows:12] landscape:w-104 landscape:[--rows:6]">
      <Leaflet
        isOpen={isOpen}
        parts={[
          ...PARTS_OF_FLOORS.map((part) => (
            <div key={part[0]} className="landscape:flex landscape:flex-row-reverse">
              {part.map(buttonTo)}
            </div>
          )),
          <div key="elsewhere" className="border-ink border-t-4 landscape:flex">
            <LanguageLink label={labels.otherLanguage} className={ROW} onClick={tour.foldMenu} />
            <WheelLink label={labels.wheel} className={`${ROW} whitespace-nowrap`} />
          </div>,
        ]}
      />
    </div>
  );
}
