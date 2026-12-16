'use client';

import { useLocale } from 'next-intl';
import { otherLocaleThan } from '@/i18n/routing';
import { sameWheelIn } from '@/lib/portfolioLinks';
import styles from './wheel.module.css';

interface OtherLanguageProps {
  /** The name of the other language, in that language. */
  label: string;
}

/** The wheel in the other language. Only in front of a wheel that waits: the page opens again, and a result would be lost. */
export default function OtherLanguage({ label }: OtherLanguageProps) {
  const otherLocale = otherLocaleThan(useLocale());

  return (
    <a href={sameWheelIn(otherLocale, window.location.search)} lang={otherLocale} className={styles.language}>
      {label}
    </a>
  );
}
