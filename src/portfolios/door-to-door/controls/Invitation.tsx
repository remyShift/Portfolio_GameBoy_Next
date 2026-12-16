import { useState } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
import { useObservable } from '@/scene/useObservable';
import type { InvitationLabels } from '../floorCopy';
import type { Tour } from '../tour';

interface InvitationProps {
  tour: Tour;
  labels: InvitationLabels;
}

const ACTION =
  'border-ink h-12 cursor-pointer touch-manipulation content-center px-4 text-center focus-visible:outline-4 focus-visible:-outline-offset-4 portrait:w-1/2 portrait:border-t-4 landscape:border-l-4';

/** How to write to Rémy, once the last door is open: the visitor chooses to, the door never does it for them. */
export default function Invitation({ tour, labels }: InvitationProps) {
  const answer = useObservable(tour.answer);

  return answer?.floor === 'your-place' && answer.isOpen ? <EmailAddress labels={labels} /> : null;
}

function EmailAddress({ labels }: Pick<InvitationProps, 'labels'>) {
  const [isCopied, setIsCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(EMAIL_ADDRESS).then(
      () => setIsCopied(true),
      // The browser refuses the clipboard: the address is still there, to be selected.
      () => undefined,
    );

  return (
    <address className="border-ink pointer-events-auto flex flex-wrap border-4 bg-white text-xl not-italic portrait:w-full portrait:max-w-md landscape:absolute landscape:bottom-3 landscape:left-3">
      <span className="h-12 content-center px-4 text-center text-2xl select-all portrait:w-full">{EMAIL_ADDRESS}</span>
      <button
        type="button"
        aria-live="polite"
        className={`${ACTION} focus-visible:outline-ink`}
        onClick={() => void copy()}
      >
        {isCopied ? labels.copied : labels.copy}
      </button>
      <a href={`mailto:${EMAIL_ADDRESS}`} className={`${ACTION} bg-ink text-white focus-visible:outline-white`}>
        {labels.write}
      </a>
    </address>
  );
}
