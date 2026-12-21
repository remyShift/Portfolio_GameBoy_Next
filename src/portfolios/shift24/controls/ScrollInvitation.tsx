import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';
import Hint from './Hint';

/** The page goes into the shop as the visitor scrolls it. Said until they have. */
export default function ScrollInvitation({ tour, text }: { tour: Tour; text: string }) {
  const hasScrolled = useObservable(tour.hasScrolled);
  const isInTheStreet = useObservable(tour.stop) === 'street';
  // Why: a fridge says what to do in the same place.
  if (!isInTheStreet) return null;

  return <Hint isGone={hasScrolled}>{text}</Hint>;
}
