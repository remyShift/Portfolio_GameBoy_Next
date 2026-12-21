import { useOtherLanguage } from '@/language/useOtherLanguage';
import { STUCK_ON } from './styles';

/** The same pile in the other language, which changes in place (ADR 0010). A tag of cardboard, as tied to a pair. */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('sneakers')} className={`${STUCK_ON} bg-carton rotate-1 rounded-sm pr-4 pl-3`}>
      <span aria-hidden="true" className="bg-ink/30 ring-paper/80 size-2.5 shrink-0 rounded-full ring-2" />
      <span>{label}</span>
    </a>
  );
}
