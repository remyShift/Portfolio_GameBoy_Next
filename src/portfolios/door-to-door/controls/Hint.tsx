import { useObservable } from '@/scene/useObservable';
import { FLOORS } from '../looks';
import type { Tour } from '../tour';

/** Tells what can be done here, until the visitor has done some of it. */
export default function Hint({ tour, text }: { tour: Tour; text: string }) {
  const floor = useObservable(tour.floor);
  const answer = useObservable(tour.answer);
  const isUseful = floor === FLOORS[0] && answer === null;

  return (
    <p
      className={`bg-white px-3 py-1 text-center text-lg text-balance duration-300 motion-safe:transition-[opacity,visibility] ${isUseful ? '' : 'invisible opacity-0'}`}
    >
      {text}
    </p>
  );
}
