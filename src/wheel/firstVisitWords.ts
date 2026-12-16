import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/types/locale';
import type { WheelWords } from './WheelControls';

export async function firstVisitWords(locale: Locale): Promise<WheelWords> {
  const t = await getTranslations({ locale, namespace: 'wheel' });
  return {
    explanation: t('explanation'),
    spin: t('spin'),
    spinAgain: t('spinAgain'),
    drawn: t('drawn'),
    enter: t('enter'),
    cheat: t('cheat'),
    choose: t('choose'),
    backToTheDraw: t('backToTheDraw'),
    names: { gameboy: t('names.gameboy'), 'door-to-door': t('names.door-to-door') },
  };
}
