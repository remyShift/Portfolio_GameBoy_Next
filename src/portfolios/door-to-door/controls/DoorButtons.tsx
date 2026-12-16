import { type RefCallback, useEffect, useRef } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { Listeners } from '@/scene/listeners';
import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy } from '../floorCopy';
import { type Floor, FLOORS } from '../looks';
import type { DoorZones } from '../scene/doorZones';
import type { Tour } from '../tour';
import type { VisitedFloor } from '../visit';

interface DoorButtonsProps {
  tour: Tour;
  floors: FloorsCopy;
  closeLabel: string;
  doorZones: Listeners<DoorZones>;
}

const DOOR =
  'pointer-events-auto invisible absolute top-0 left-0 block cursor-pointer touch-manipulation focus-visible:outline-4 focus-visible:outline-ink [-webkit-tap-highlight-color:transparent]';

/** Real buttons, transparent, laid over the doors in view. At the last one, the visitor rings: it writes to Rémy. */
export default function DoorButtons({ tour, floors, closeLabel, doorZones }: DoorButtonsProps) {
  const doorsRef = useRef(new Map<Floor, HTMLElement>());
  const answer = useObservable(tour.answer);

  // Why: they follow the camera at each frame, too often to go through React.
  useEffect(
    () =>
      doorZones.listen((zones) => {
        for (const [floor, door] of doorsRef.current) placeOver(door, zones.get(floor));
      }),
    [doorZones],
  );

  const refOf =
    (floor: Floor): RefCallback<HTMLElement> =>
    (door) => {
      if (door) doorsRef.current.set(floor, door);
      else doorsRef.current.delete(floor);
    };
  const isOpenAt = (floor: VisitedFloor) => answer?.floor === floor && answer.isOpen;

  return FLOORS.map((floor) =>
    floor === 'your-place' ? (
      <a
        key={floor}
        ref={refOf(floor)}
        href={`mailto:${EMAIL_ADDRESS}`}
        aria-label={floors[floor].ring}
        className={DOOR}
      />
    ) : (
      <button
        key={floor}
        ref={refOf(floor)}
        type="button"
        aria-label={isOpenAt(floor) ? closeLabel : floors[floor].ring}
        className={DOOR}
        onClick={() => tour.ring(floor)}
      />
    ),
  );
}

function placeOver({ style }: HTMLElement, zone: ReturnType<DoorZones['get']>) {
  style.setProperty('visibility', zone ? 'visible' : 'hidden');
  if (!zone) return;
  style.setProperty('transform', `translate(${zone.left}px, ${zone.top}px)`);
  style.setProperty('width', `${zone.width}px`);
  style.setProperty('height', `${zone.height}px`);
}
