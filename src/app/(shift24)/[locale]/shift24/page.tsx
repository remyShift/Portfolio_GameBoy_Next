import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import ShopStage, { type StageWords } from '@/portfolios/shift24/ShopStage';
import { shopWordsIn } from '@/portfolios/shift24/shopWords';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('shift24', locale as Locale);
}

export default async function Shift24Page({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ShopStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'shift24' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    unavailable: t('unavailable'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    shop: shopWordsIn(locale),
  };
}
