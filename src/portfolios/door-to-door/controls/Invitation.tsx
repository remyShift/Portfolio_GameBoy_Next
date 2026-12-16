import { useState } from 'react';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { InvitationLabels } from '../floorCopy';

const ACTION =
  'border-ink h-12 w-1/2 cursor-pointer touch-manipulation content-center border-t-4 px-4 text-center focus-visible:outline-4 focus-visible:-outline-offset-4';

/** How to write to Rémy from the last door: the visitor chooses to, the door never does it for them. */
export default function Invitation({ labels }: { labels: InvitationLabels }) {
  const [isCopied, setIsCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(EMAIL_ADDRESS).then(
      () => setIsCopied(true),
      // The browser refuses the clipboard: the address is still there, to be selected.
      () => undefined,
    );

  return (
    <address className="border-ink flex flex-wrap border-t-4 text-xl not-italic">
      <span className="h-12 w-full content-center px-2 text-center select-all lg:text-2xl portrait:text-2xl">
        {EMAIL_ADDRESS}
      </span>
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
