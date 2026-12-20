import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import PileStage, { type StageWords } from '@/portfolios/sneakers/PileStage';
import { pileWordsIn } from '@/portfolios/sneakers/pileWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('sneakers', locale as Locale);
}

export default async function SneakersPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PileStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'sneakers' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    otherLanguage: t('otherLanguage'),
    unavailable: t('unavailable'),
    wheel: tWheel('link'),
    pile: pileWordsIn(locale),
  };
}
