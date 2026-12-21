import { useState } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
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

type Copy = 'not-yet' | 'copied' | 'refused';

/** Copies the address, and says whether the browser let it: it never pretends. */
function CopyAddress({ controls }: { controls: PileWords['controls'] }) {
  const [copy, setCopy] = useState<Copy>('not-yet');
  const labels: Record<Copy, string> = {
    'not-yet': controls.copy,
    copied: controls.copied,
    refused: controls.copyRefused,
  };
  const copyAddress = () =>
    writeToTheClipboard(EMAIL_ADDRESS).then(
      () => setCopy('copied'),
      // The browser refused: the address is still there, to be selected.
      () => setCopy('refused'),
    );

  return (
    <button type="button" aria-live="polite" onClick={() => void copyAddress()} className={ACTION}>
      {labels[copy]}
    </button>
  );
}

function writeToTheClipboard(text: string): Promise<void> {
  // Why: a page served without HTTPS has no clipboard, whatever the types of the browser say.
  const clipboard: Clipboard | undefined = navigator.clipboard;
  return clipboard ? clipboard.writeText(text) : Promise.reject(new Error('This browser has no clipboard'));
}
