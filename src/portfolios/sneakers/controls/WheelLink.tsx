import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';
import { BOX_LOOKS, EMPTY_BOX_LOOK } from '../looks';
import { BUTTON } from './styles';

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label }: { label: string }) {
  return (
    <a href={addressOf('wheel', useLocale())} className={`${BUTTON} bg-ink text-paper gap-2.5 pl-3`}>
      <BoxWheel />
      <span>{label}</span>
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
    <svg aria-hidden="true" viewBox="2 0 20 23" className="stroke-paper h-7 w-6 shrink-0" strokeLinejoin="round">
      {SEATS.map((seat, index) => (
        <path key={seat} d={seat} fill={SEAT_COLOURS[index]} strokeWidth="1" />
      ))}
      <circle cx="12" cy="13" r="8.5" fill="none" strokeWidth="1.5" />
      <circle cx="12" cy="13" r="1.6" className="fill-ink" strokeWidth="1" />
      <path d="M9 1h6l-3 5Z" className="fill-paper" strokeWidth="1" />
    </svg>
  );
}
