import { useOtherLanguage } from '@/language/useOtherLanguage';
import type { LinkFocus } from '@/scene/useLinkFocus';

interface LanguageLinkProps extends LinkFocus {
  /** The name of the other language, in that language. */
  label: string;
  className?: string;
}

/** The same building, on the same floor, in the other language. */
export default function LanguageLink({ label, ...link }: LanguageLinkProps) {
  return (
    <a {...useOtherLanguage('door-to-door')} {...link}>
      {label}
    </a>
  );
}
