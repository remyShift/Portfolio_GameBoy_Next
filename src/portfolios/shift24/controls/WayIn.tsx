import { useObservable } from '@/scene/useObservable';
import type { ShopWords } from '../shopWords';
import type { Tour } from '../tour';
import Hint from './Hint';
import { LABEL } from './styles';

interface WayInProps {
  tour: Tour;
  controls: ShopWords['controls'];
  /** The button goes once pressed: something else has to take its focus. */
  onEntered: () => void;
}

/** In the street, until the visitor has opened the doors: how to, and the keyboard's way to do it. */
export default function WayIn({ tour, controls, onEntered }: WayInProps) {
  if (useObservable(tour.isOpen)) return null;
  const enter = () => {
    tour.enter();
    onEntered();
  };
  return (
    <>
      <Hint>{controls.door}</Hint>
      <button type="button" onClick={enter} className={`${LABEL} pointer-events-auto cursor-pointer`}>
        {controls.enter}
      </button>
    </>
  );
}
