import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageUrl } from '@/lib/siteUrls';
import GameBoyStage from '@/portfolios/gameboy/GameBoyStage';
import { mountainCopyIn } from '@/portfolios/gameboy/mountain/copy';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gameboy3d' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: { canonical: pageUrl('/gameboy-3d', locale) },
  };
}

export default async function GameBoy3dPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'gameboy3d' });

  return (
    <main className="relative">
      <h1 className="absolute inset-x-0 top-0 px-6 pt-8 text-center text-base leading-relaxed sm:text-xl">
        {t('title')}
      </h1>
      <GameBoyStage
        unavailableMessage={t('unavailable')}
        scrollInvitation={t('scroll')}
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
    </main>
  );
}
