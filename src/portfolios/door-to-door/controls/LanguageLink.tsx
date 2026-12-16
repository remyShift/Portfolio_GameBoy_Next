import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { otherLocaleThan } from '@/i18n/routing';
import { type Portfolio, PORTFOLIO_KEY } from '@/lib/portfolioChoice';
import type { LinkFocus } from '@/scene/useLinkFocus';

interface LanguageLinkProps extends LinkFocus {
  /** The name of the other language, in that language. */
  label: string;
  className?: string;
  onClick?: () => void;
}

const THIS_PORTFOLIO: Portfolio = 'door-to-door';
// Why: a browser that refuses cookies would get the GameBoy back, so the address names the portfolio (ADR 0002).
const THIS_PAGE = { pathname: '/', query: { [PORTFOLIO_KEY]: THIS_PORTFOLIO } };

/** The same floor, in the other language: the page stays where it is scrolled. */
export default function LanguageLink({ label, ...link }: LanguageLinkProps) {
  const otherLocale = otherLocaleThan(useLocale());

  return (
    <Link href={THIS_PAGE} locale={otherLocale} lang={otherLocale} prefetch={false} replace scroll={false} {...link}>
      {label}
    </Link>
  );
}
