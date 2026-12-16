import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy } from '../floorCopy';
import type { Tour } from '../tour';

/** Says where the character goes, and what the doors do, to who does not see it. */
export default function SpokenTour({ tour, floors }: { tour: Tour; floors: FloorsCopy }) {
  const floor = useObservable(tour.floor);
  const answer = useObservable(tour.answer);

  return (
    <p role="status" className="sr-only">
      {answer ? floors[answer.floor].answer : floors[floor].fullName}
    </p>
  );
}
