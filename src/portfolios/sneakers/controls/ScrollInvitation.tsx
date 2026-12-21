import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';

// Why 54vw on a wide screen: under the title, which ends 8vw from the right and is 38vw wide. Why important: the layer
// over the pile gives the pointer back to what it holds, and a tap on the label goes to the scene under it.
const AT_THE_BOTTOM =
  'pointer-events-none! absolute bottom-[max(1.125rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 lying:left-[54vw] lying:translate-x-0 flex items-center gap-2 rounded-xs border border-dashed border-ink/50 bg-paper/85 px-3 py-1.5 font-label text-sm font-bold tracking-wider whitespace-nowrap text-ink uppercase motion-safe:transition-[opacity,visibility] motion-safe:duration-500';

/** Printed small, as on a label: the page goes down the pile as the visitor scrolls it, until they have. */
export default function ScrollInvitation({ tour, text }: { tour: Tour; text: string }) {
  const hasScrolled = useObservable(tour.hasScrolled);

  return (
    <p className={`${AT_THE_BOTTOM} ${hasScrolled ? 'invisible opacity-0' : ''}`}>
      {text}
      <svg aria-hidden="true" viewBox="0 0 12 14" className="motion-safe:animate-nudge h-3.5 w-3">
        <path d="M6 1v11M1.5 7.5 6 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </p>
  );
}
