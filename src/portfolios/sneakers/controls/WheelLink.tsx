import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { BOX_LOOKS, EMPTY_BOX_LOOK } from '../looks';
import { STUCK_ON } from './styles';

/** Leads to the other portfolios, through the wheel. A label, as on the boxes: the wheel where the size is printed. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a
      href={addressOf('wheel', useLocale())}
      className={`${STUCK_ON} border-ink bg-paper -rotate-1 rounded-xs border-2 py-0 pr-3 pl-0`}
    >
      <span className="border-ink flex self-stretch border-r-2 px-1.5">
        <BoxWheel />
      </span>
      <span>{label}</span>
      <Barcode />
    </a>
  );
}

const SEATS = [
  'M12 13L12 4.5A8.5 8.5 0 0 1 19.36 8.75Z',
  'M12 13L19.36 8.75A8.5 8.5 0 0 1 19.36 17.25Z',
  'M12 13L19.36 17.25A8.5 8.5 0 0 1 12 21.5Z',
  'M12 13L12 21.5A8.5 8.5 0 0 1 4.64 17.25Z',
  'M12 13L4.64 17.25A8.5 8.5 0 0 1 4.64 8.75Z',
  'M12 13L4.64 8.75A8.5 8.5 0 0 1 12 4.5Z',
];
const SEAT_COLOURS = [...Object.values(BOX_LOOKS).map(({ box }) => box), EMPTY_BOX_LOOK.box];

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), here in the colours of the boxes. */
function BoxWheel() {
  return (
    <svg aria-hidden="true" viewBox="2 0 20 23" className="stroke-ink m-auto h-7 w-6 shrink-0" strokeLinejoin="round">
      {SEATS.map((seat, index) => (
        <path key={seat} d={seat} fill={SEAT_COLOURS[index]} strokeWidth="1" />
      ))}
      <circle cx="12" cy="13" r="8.5" fill="none" strokeWidth="1.5" />
      <circle cx="12" cy="13" r="1.6" className="fill-ink" strokeWidth="1" />
      <path d="M9 1h6l-3 5Z" className="fill-ink" strokeWidth="1" />
    </svg>
  );
}

// Bars of different widths, as on the labels of the boxes.
const BARS =
  'M0 0h1.2v14H0ZM2.4 0h.6v14h-.6ZM3.6 0h.6v14h-.6ZM4.8 0h1.8v14H4.8ZM8.4 0h.6v14h-.6ZM9.6 0h1.2v14H9.6ZM11.4 0h.6v14h-.6ZM13.2 0h.6v14h-.6ZM14.4 0h1.8v14h-1.8Z';

function Barcode() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16.2 14"
      preserveAspectRatio="none"
      className="fill-ink h-4 w-4 shrink-0 max-[25rem]:hidden"
    >
      <path d={BARS} />
    </svg>
  );
}
