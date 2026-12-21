import { useOtherLanguage } from '@/language/useOtherLanguage';
import { LABEL } from './styles';

/** The same shop in the other language, which changes in place (ADR 0010). */
export default function LanguageLink({ label }: { label: string }) {
  return (
    <a {...useOtherLanguage('shift24')} className={LABEL}>
      {label}
    </a>
  );
}
