import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageUrl } from '@/lib/siteUrls';
import GameBoyStage from '@/portfolios/gameboy/GameBoyStage';
import { mountainCopyIn } from '@/portfolios/gameboy/mountain/copy';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

const SHARING_IMAGE = '/assets/img/sharing.jpg';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gameboy3d' });
  const title = t('title');
  const description = t('description');
  const address = pageUrl('/', locale);

  return {
    title,
    description,
    alternates: { canonical: address },
    openGraph: {
      title,
      description,
      url: address,
      siteName: 'remyShift',
      images: [{ url: SHARING_IMAGE, width: 1200, height: 630, alt: t('sharingImage') }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [SHARING_IMAGE] },
  };
}

export default async function HomePage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'gameboy3d' });

  return (
    <GameBoyStage
      title={t('title')}
      unavailableMessage={t('unavailable')}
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
