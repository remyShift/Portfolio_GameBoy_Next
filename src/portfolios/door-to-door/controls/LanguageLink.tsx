import { useOtherLanguage } from '@/language/useOtherLanguage';
import { linkTo } from '@/lib/portfolioLinks';
import type { LinkFocus } from '@/scene/useLinkFocus';

interface LanguageLinkProps extends LinkFocus {
  /** The name of the other language, in that language. */
  label: string;
  className?: string;
}

/** The same building, on the same floor, in the other language. */
export default function LanguageLink({ label, ...link }: LanguageLinkProps) {
  // Why: a browser that refuses cookies would get the GameBoy back in another tab, so the link names the portfolio.
  const otherLanguage = useOtherLanguage({ search: linkTo('door-to-door') });

  return (
    <a {...otherLanguage} {...link}>
      {label}
    </a>
  );
}
