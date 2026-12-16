import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';

/** Tells what can be done here, until the visitor has done some of it. */
export default function Hint({ tour, text }: { tour: Tour; text: string }) {
  const hasExplored = useObservable(tour.hasExplored);

  return (
    <p
      className={`bg-white px-3 py-1 text-center text-lg text-balance duration-300 motion-safe:transition-[opacity,visibility] ${hasExplored ? 'invisible opacity-0' : ''}`}
    >
      {text}
    </p>
  );
}
