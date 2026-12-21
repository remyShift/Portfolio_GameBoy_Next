'use client';

import type { Translated } from '@/language/inEveryLanguage';
import { useWords } from '@/language/useLanguage';
import { useTitle } from '@/language/useTitle';
import LanguageLink from './controls/LanguageLink';
import WheelLink from './controls/WheelLink';
import type { ShopWords } from './shopWords';
import TextVersion from './TextVersion';
import Ticket from './Ticket';

/** What is written in the shop and around it, in one language. */
export interface StageWords {
  title: string;
  otherLanguage: string;
  /** Of the link to the wheel. */
  wheel: string;
  shop: ShopWords;
}

/** The convenience store SHIFT24. Its products, then the ticket of the till. */
export default function ShopStage({ words }: { words: Translated<StageWords> }) {
  const { title, otherLanguage, wheel, shop } = useWords(words);
  useTitle(title);

  return (
    <main>
      <nav className="mx-auto flex max-w-xl items-center justify-between gap-2 p-4">
        <WheelLink label={wheel} />
        <LanguageLink label={otherLanguage} />
      </nav>
      <h1 className="font-logo mx-auto max-w-xl px-4 pt-4 pb-8 text-4xl leading-none font-extrabold text-balance">
        {title}
      </h1>
      <TextVersion products={shop.products} />
      <div className="grid justify-items-center px-4 pb-20">
        <Ticket shop={shop} />
      </div>
    </main>
  );
}
