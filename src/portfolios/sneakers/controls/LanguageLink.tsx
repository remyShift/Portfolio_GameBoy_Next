import { useOtherLanguage } from '@/language/useOtherLanguage';
import { BUTTON } from './styles';

/** The same pile in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('sneakers')} className={`${BUTTON} border-ink bg-paper border-2`}>
      {label}
    </a>
  );
}
