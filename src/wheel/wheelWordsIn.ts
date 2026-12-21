import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/types/locale';
import type { WheelWords } from './WheelControls';

export async function wheelWordsIn(locale: Locale): Promise<WheelWords> {
  const t = await getTranslations({ locale, namespace: 'wheel' });
  return {
    title: t('title'),
    explanation: t('explanation'),
    hint: t('hint'),
    spin: t('spin'),
    spinAgain: t('spinAgain'),
    startOver: t('startOver'),
    drawn: t('drawn'),
    enter: t('enter'),
    cheat: t('cheat'),
    choose: t('choose'),
    backToTheDraw: t('backToTheDraw'),
    otherLanguage: t('otherLanguage'),
    names: {
      gameboy: t('names.gameboy'),
      'door-to-door': t('names.door-to-door'),
      sneakers: t('names.sneakers'),
      shift24: t('names.shift24'),
    },
  };
}
