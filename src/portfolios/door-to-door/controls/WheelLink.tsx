import { useLocale } from '@/language/useLanguage';
import { addressOf } from '@/lib/addresses';

interface WheelLinkProps {
  label: string;
  className?: string;
}

/** Leads to the other portfolios, through the wheel. */
export default function WheelLink({ label, className }: WheelLinkProps) {
  return (
    <a href={addressOf('wheel', useLocale())} className={className}>
      <InkWheel />
      <span>{label}</span>
    </a>
  );
}

/** The wheel of fortune that every portfolio draws in its own way (ADR 0002), with a pen that wavers here. */
function InkWheel() {
  return (
    <svg
      aria-hidden="true"
      viewBox="3 0 18 24"
      strokeLinecap="round"
      className="stroke-ink fill-ink h-7 w-5.5 shrink-0"
    >
      <path d="M6.5 22.6l11.2-.3M12 20v2.4" strokeWidth="2" />
      <path
        d="M12.2 3.9c4.6-.1 8 3.6 8 8.2s-3.7 8-8.3 7.9S3.9 16.5 4 11.9 7.6 4 12.2 3.9Z"
        strokeWidth="2"
        className="fill-white"
      />
      <path d="M12 4.5l.2 15M4.5 12.1l15-.2M6.8 6.6l10.5 10.8M17.3 6.7L6.7 17.2" strokeWidth="1.1" />
      <circle cx="12" cy="12" r="2" stroke="none" />
      <path d="M8.6.9l7-.2-3.5 6.5Z" strokeWidth="1" className="stroke-white" />
    </svg>
  );
}
