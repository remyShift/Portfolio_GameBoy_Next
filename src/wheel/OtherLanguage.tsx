'use client';

import { useOtherLanguage } from '@/language/useOtherLanguage';
import styles from './wheel.module.css';

interface OtherLanguageProps {
  /** The name of the other language, in that language. */
  label: string;
}

/** The same wheel in the other language, with its result. */
export default function OtherLanguage({ label }: OtherLanguageProps) {
  return (
    <a {...useOtherLanguage('wheel')} className={styles.language}>
      {label}
    </a>
  );
}
