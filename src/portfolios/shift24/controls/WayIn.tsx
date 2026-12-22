import { useObservable } from '@/scene/useObservable';
import type { ShopWords } from '../shopWords';
import type { Tour } from '../tour';
import Hint from './Hint';
import { LABEL } from './styles';

/** In the street, until the visitor has opened the doors: how to, and the keyboard's way to do it. */
export default function WayIn({ tour, controls }: { tour: Tour; controls: ShopWords['controls'] }) {
  if (useObservable(tour.isOpen)) return null;
  return (
    <>
      <Hint>{controls.door}</Hint>
      <button type="button" onClick={tour.enter} className={`${LABEL} pointer-events-auto cursor-pointer`}>
        {controls.enter}
      </button>
    </>
  );
}
