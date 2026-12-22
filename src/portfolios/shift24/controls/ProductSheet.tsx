import { type RefObject, useId } from 'react';
import { KEEPS_POINTER } from '@/scene/followDrag';
import { useModal } from '@/scene/useModal';
import { useObservable } from '@/scene/useObservable';
import type { Product, ShopWords } from '../shopWords';
import type { Tour } from '../tour';
import { BUTTON_IN_A_PAIR } from './styles';

interface ProductSheetProps {
  tour: Tour;
  shop: ShopWords;
  /** The scene follows the finger on what the sheet does not cover. */
  sheetRef: RefObject<HTMLDialogElement | null>;
  /** Once the door is shut. */
  onClosed: () => void;
}

// Why the whole screen: what the card does not cover is the scene, where the finger turns the product or puts it back.
const OVER_THE_SCENE =
  'fixed inset-0 m-0 h-full max-h-none w-full max-w-none touch-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent';
const CARD =
  'absolute inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] grid touch-pan-y gap-3 rounded-xl bg-white p-5 text-ink motion-safe:transition-[opacity,translate] motion-safe:duration-300 lying:inset-x-auto lying:right-[max(3rem,8vw)] lying:bottom-1/2 lying:w-[min(26rem,40vw)] lying:translate-y-1/2';
const AWAY = 'pointer-events-none opacity-0 motion-safe:translate-y-10';

/** The story of the product that is out, its link, and the way to put it back. */
export default function ProductSheet({ tour, shop, sheetRef, onClosed }: ProductSheetProps) {
  const out = useObservable(tour.productOut);
  const titleRef = useModal(sheetRef, { isOpen: out !== null && !out.isPutBack });
  const titleId = useId();
  const product = shop.products.find(({ project }) => project === out?.project);

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={titleId}
      className={OVER_THE_SCENE}
      onClose={() => {
        tour.closeDoor();
        onClosed();
      }}
    >
      <div {...KEEPS_POINTER} className={`${CARD} ${out?.isReadable ? '' : AWAY}`}>
        {product && (
          <Story
            product={product}
            title={{ id: titleId, ref: titleRef }}
            closeLabel={shop.controls.close}
            onClose={tour.closeDoor}
          />
        )}
      </div>
    </dialog>
  );
}

interface StoryProps {
  product: Product;
  title: { id: string; ref: RefObject<HTMLHeadingElement | null> };
  closeLabel: string;
  onClose: () => void;
}

function Story({ product, title, closeLabel, onClose }: StoryProps) {
  const { name, kind, koreanKind, story, stacks, link } = product;
  return (
    <>
      <div>
        <h2 {...title} tabIndex={-1} className="font-logo text-[1.625rem] leading-tight font-extrabold outline-none">
          {name}
        </h2>
        <p>
          {kind}, <span lang="ko">{koreanKind}</span>
        </p>
      </div>
      {/* Why it takes the focus: a story longer than its room scrolls with the arrows too. */}
      <div
        tabIndex={0}
        className="focus-visible:outline-shop max-h-[min(30vh,14rem)] overflow-y-auto overscroll-contain leading-normal focus-visible:outline-3"
      >
        <p>{story}</p>
        <p className="mt-2 font-bold">{stacks}</p>
      </div>
      <p className="flex flex-wrap gap-2.5">
        {link && (
          <a
            href={link.url}
            aria-label={link.label}
            target="_blank"
            rel="noopener"
            className={`${BUTTON_IN_A_PAIR} bg-shop text-white`}
          >
            {link.shortLabel}
          </a>
        )}
        <button type="button" onClick={onClose} className={`${BUTTON_IN_A_PAIR} border-ink cursor-pointer border-2`}>
          {closeLabel}
        </button>
      </p>
    </>
  );
}
