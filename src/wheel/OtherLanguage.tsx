'use client';

import { useOtherLanguage } from '@/language/useOtherLanguage';
import styles from './wheel.module.css';

interface OtherLanguageProps {
  /** The name of the other language, in that language. */
  label: string;
  /** What the address said when the page opened: another tab has to know it too. */
  search: string;
}

/** The same wheel in the other language, with its result. */
export default function OtherLanguage({ label, search }: OtherLanguageProps) {
  return (
    <a {...useOtherLanguage({ search })} className={styles.language}>
      {label}
    </a>
  );
}
