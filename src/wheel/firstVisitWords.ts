import { getTranslations } from 'next-intl/server';
import type { Portfolio } from '@/lib/portfolioChoice';
import type { Locale } from '@/types/locale';
import type { FirstVisitWords } from './FirstVisit';

export async function firstVisitWords(portfolio: Portfolio, locale: Locale): Promise<FirstVisitWords> {
  const t = await getTranslations({ locale, namespace: 'wheel' });
  return { explanation: t('explanation'), skip: t('skip'), drawn: t(`drawn.${portfolio}`) };
}
