'use client';

import { useLocale } from 'next-intl';
import { otherLocaleThan } from '@/i18n/routing';
import { sameWheelIn } from '@/lib/portfolioLinks';
import styles from './wheel.module.css';

interface OtherLanguageProps {
  /** The name of the other language, in that language. */
  label: string;
  /** What the address said when the page opened: the next page has to know it too. */
  search: string;
}

/** The wheel in the other language. Only in front of a wheel that waits: the page opens again, and a result would be lost. */
export default function OtherLanguage({ label, search }: OtherLanguageProps) {
  const otherLocale = otherLocaleThan(useLocale());

  return (
    <a href={sameWheelIn(otherLocale, search)} lang={otherLocale} className={styles.language}>
      {label}
    </a>
  );
}
