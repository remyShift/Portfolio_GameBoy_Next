import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';

/** The page goes into the shop as the visitor scrolls it. Said until they have. */
export default function ScrollInvitation({ tour, text }: { tour: Tour; text: string }) {
  const hasScrolled = useObservable(tour.hasScrolled);

  return (
    <p
      className={`bg-night/85 rounded-lg px-3 py-1.5 motion-safe:transition-[opacity,visibility] motion-safe:duration-500 ${hasScrolled ? 'invisible opacity-0' : ''}`}
    >
      {text}
    </p>
  );
}
