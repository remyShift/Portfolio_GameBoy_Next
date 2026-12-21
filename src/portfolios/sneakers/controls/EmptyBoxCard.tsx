import { EMAIL_ADDRESS } from '@/content/facts';
import { type AddressCopy, useAddressCopy } from '@/content/useAddressCopy';
import { useObservable } from '@/scene/useObservable';
import type { PileWords } from '../pileWords';
import type { Tour } from '../tour';
import { BUTTON, CARD, CARD_AWAY } from './styles';
import { useCovering } from './useCovering';

interface EmptyBoxCardProps {
  tour: Tour;
  pile: PileWords;
  /** Told the part of the screen that the card covers, for the camera to frame the box above it. */
  onCover: (share: number) => void;
}

const ACTION = `${BUTTON} bg-ink text-paper cursor-pointer whitespace-nowrap`;

/** At the empty box, the place of the visitor: from when Rémy is available, and where to write. */
export default function EmptyBoxCard({ tour, pile, onCover }: EmptyBoxCardProps) {
  const isThere = useObservable(tour.stop) === 'empty-box';
  const cardRef = useCovering<HTMLElement>(onCover);
  const { title, textAroundTheAddress } = pile.emptyBox;
  const [before, after] = textAroundTheAddress;

  return (
    <section ref={cardRef} aria-label={title} inert={!isThere} className={`${CARD} ${isThere ? '' : CARD_AWAY}`}>
      <h2 className="font-figure text-[clamp(1.5625rem,6.6vw,2.125rem)] leading-none tracking-tight">{title}</h2>
      <p className="text-[1.0625rem] leading-snug">
        {before}
        <span className="font-bold select-all">{EMAIL_ADDRESS}</span>
        {after}
      </p>
      <p className="mt-1.5 flex flex-wrap gap-2.5">
        <a href={`mailto:${EMAIL_ADDRESS}`} className={ACTION}>
          {pile.controls.write}
        </a>
        <CopyAddress controls={pile.controls} />
      </p>
    </section>
  );
}

/** Copies the address, and says whether the browser let it. */
function CopyAddress({ controls }: { controls: PileWords['controls'] }) {
  const { copy, copyAddress } = useAddressCopy();
  const labels: Record<AddressCopy, string> = {
    'not-yet': controls.copy,
    copied: controls.copied,
    refused: controls.copyRefused,
  };

  return (
    <button type="button" aria-live="polite" onClick={() => void copyAddress()} className={ACTION}>
      {labels[copy]}
    </button>
  );
}
