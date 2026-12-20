'use client';

import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import LanguageLink from './controls/LanguageLink';
import WheelLink from './controls/WheelLink';
import type { PileWords } from './pileWords';
import TextVersion from './TextVersion';

/** What is written around the pile and on it, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  pile: PileWords;
}

/** The pile of sneaker boxes. Until its scene comes, the page shows what it tells. */
export default function PileStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, pile } = useWords(words);
  useTitle(title);

  return (
    <main>
      <nav className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <TextVersion title={title} pile={pile} />
    </main>
  );
}
