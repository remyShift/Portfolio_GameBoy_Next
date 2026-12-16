import { getTranslations, setRequestLocale } from 'next-intl/server';
import { homeMetadata } from '@/app/homeMetadata';
import GameBoyStage from '@/portfolios/gameboy/GameBoyStage';
import { mountainCopyIn } from '@/portfolios/gameboy/mountain/copy';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return homeMetadata(locale as Locale);
}

export default async function HomePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'gameboy' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });

  return (
    <GameBoyStage
      title={t('title')}
      unavailableMessage={t('unavailable')}
      wheelLabel={tWheel('link')}
      copy={mountainCopyIn(locale as Locale)}
      controlLabels={{
        console: t('controls.console'),
        up: t('controls.up'),
        down: t('controls.down'),
        left: t('controls.left'),
        right: t('controls.right'),
        a: t('controls.a'),
        b: t('controls.b'),
        start: t('controls.start'),
        select: t('controls.select'),
        light: t('controls.light'),
        volume: t('controls.volume'),
      }}
    />
  );
}
