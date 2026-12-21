import { useObservable } from '@/scene/useObservable';
import { markColourOf } from '../looks';
import type { PileWords } from '../pileWords';
import { type Stop, STOPS } from '../stops';
import type { Tour } from '../tour';

interface StopPileProps {
  tour: Tour;
  pile: PileWords;
}

// Why: a colour alone says nothing before the first press. On a phone held upright, the name of the stop in view is
// written beside it; a wide screen has its cards there, and shows a name over them under the pointer or the focus. Not
// over them on a phone: there the card of the gauge can reach the little pile, and is read first.
const NAME =
  'bg-paper text-ink border-ink pointer-events-none absolute top-1/2 right-full -translate-y-1/2 rounded-xs border px-1.5 py-0.5 text-[0.8125rem] leading-tight font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 upright:group-aria-[current]:opacity-100 motion-safe:transition-opacity motion-safe:duration-300';

/** A little pile of the colours of the stops, which leads to each one. On a phone held upright, nothing at the top. */
export default function StopPile({ tour, pile }: StopPileProps) {
  const inView = useObservable(tour.stop);
  const isABoxOut = useObservable(tour.boxOut) !== null;
  const atTheTop = inView === 'top' ? 'upright:invisible upright:opacity-0' : '';
  // Why: the visit stays with the box that is out, until it is put back.
  const whileABoxIsOut = isABoxOut ? 'invisible opacity-0' : '';

  return (
    <nav
      aria-label={pile.controls.stops}
      className={`lying:top-1/2 lying:-translate-y-1/2 lying:z-10 absolute top-18 right-1 motion-safe:transition-[opacity,visibility] motion-safe:duration-300 ${atTheTop} ${whileABoxIsOut}`}
    >
      <ul>
        {STOPS.map((stop) => (
          <li key={stop}>
            <button
              type="button"
              aria-label={nameOf(stop, pile)}
              aria-current={stop === inView ? 'location' : undefined}
              onClick={() => tour.goTo(stop)}
              className="group focus-visible:outline-ink relative flex h-6.5 w-8.5 cursor-pointer justify-end py-0.75 pr-1.5 focus-visible:outline-3"
            >
              <span aria-hidden="true" className={NAME}>
                {nameOf(stop, pile)}
              </span>
              <span
                style={{ backgroundColor: markColourOf(stop) }}
                className="border-ink h-full w-3.5 rounded-xs border-2 group-aria-[current]:w-6.5 motion-safe:transition-[width] motion-safe:duration-300"
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function nameOf(stop: Stop, { controls, boxes, emptyBox }: PileWords): string {
  if (stop === 'top') return controls.top;
  if (stop === 'gauge') return controls.career;
  if (stop === 'empty-box') return emptyBox.name;
  return boxes.find(({ project }) => project === stop)?.name ?? stop;
}
