import type { RefObject } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { ShopWords } from '../shopWords';
import type { Tour } from '../tour';
import Hint from './Hint';
import { LABEL } from './styles';

interface FridgeControlsProps {
  tour: Tour;
  shop: ShopWords;
  /** Gets the focus back when the door is shut. */
  buttonRef: RefObject<HTMLButtonElement | null>;
}

/** In front of a fridge: what to do with its fog, then what it sells, and the keyboard's way to open it. */
export default function FridgeControls({ tour, shop, buttonRef }: FridgeControlsProps) {
  const stop = useObservable(tour.stop);
  const isInside = useObservable(tour.isInside);
  const isDrawn = useObservable(tour.isDrawn);
  const isGlassClear = useObservable(tour.isGlassClear);
  const product = shop.products.find(({ project }) => project === stop);
  if (!product || !isInside || !isDrawn) return null;
  const { project, name, kind, koreanKind } = product;

  return (
    <>
      <Hint>
        {isGlassClear ? (
          <>
            {kind}, <span lang="ko">{koreanKind}</span>
          </>
        ) : (
          shop.controls.wipe
        )}
      </Hint>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => tour.openDoor(project)}
        className={`${LABEL} pointer-events-auto cursor-pointer`}
      >
        {shop.controls.open} <span className="sr-only">({name})</span>
      </button>
    </>
  );
}
