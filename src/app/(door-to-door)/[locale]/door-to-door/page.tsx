import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageUrl } from '@/lib/siteUrls';
import DoorToDoorStage from '@/portfolios/door-to-door/DoorToDoorStage';
import { FLOORS } from '@/portfolios/door-to-door/looks';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: { canonical: pageUrl('/door-to-door', locale) },
  };
}

export default async function DoorToDoorPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });

  return (
    <DoorToDoorStage
      title={t('title')}
      unavailableMessage={t('unavailable')}
      floorNames={FLOORS.map((floor) => t(`floors.${floor}`))}
      labels={{
        up: t('controls.up'),
        down: t('controls.down'),
        left: t('controls.left'),
        right: t('controls.right'),
        ring: t('controls.ring'),
      }}
    />
  );
}
