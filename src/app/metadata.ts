import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { pageMetadata, type PageWords } from '@/lib/pageMetadata';
import { FIRST_PORTFOLIO, type Portfolio } from '@/lib/portfolioChoice';
import type { Locale } from '@/types/locale';

const NAMESPACES = {
  gameboy: 'gameboy',
  'door-to-door': 'doorToDoor',
  sneakers: 'sneakers',
  shift24: 'shift24',
  wheel: 'wheel',
} as const;

/** The home page as robots read it: the words of the GameBoy, and the card of the wheel for its link (ADR 0002). */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const card = { ...(await wordsOf('wheel', locale)), of: 'wheel' } as const;
  return pageMetadata({ words: await wordsOf(FIRST_PORTFOLIO, locale), card }, locale);
}

/** A portfolio at its own address. */
export async function portfolioMetadata(portfolio: Portfolio, locale: Locale): Promise<Metadata> {
  const words = await wordsOf(portfolio, locale);
  return pageMetadata({ words, card: { ...words, of: portfolio } }, locale);
}

/** A portfolio under the wheel: the tab does not give away which one. */
export async function wheelMetadata(locale: Locale): Promise<Metadata> {
  const words = await wordsOf('wheel', locale);
  return pageMetadata({ words, card: { ...words, of: 'wheel' }, icon: 'wheel' }, locale);
}

async function wordsOf(shared: keyof typeof NAMESPACES, locale: Locale): Promise<PageWords> {
  const t = await getTranslations({ locale, namespace: NAMESPACES[shared] });
  return { title: t('title'), description: t('description'), sharingImage: t('sharingImage') };
}
