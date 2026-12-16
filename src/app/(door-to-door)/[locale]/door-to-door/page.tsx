import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageUrl } from '@/lib/siteUrls';
import DoorToDoorStage from '@/portfolios/door-to-door/DoorToDoorStage';
import { writeEachFloor } from '@/portfolios/door-to-door/floorCopy';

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

  const floors = writeEachFloor((floor, number) => {
    const name = t(`floors.${floor}`);
    return {
      name,
      fullName: t('floor', { number, name }),
      ring: floor === 'your-place' ? t('controls.write') : t('controls.ring', { name }),
      answer: floor === 'school-42' ? t('answers.slammed', { name }) : t('answers.open', { name }),
    };
  });

  return (
    <DoorToDoorStage
      title={t('title')}
      unavailableMessage={t('unavailable')}
      floors={floors}
      labels={{ panel: t('controls.panel'), closeDoor: t('controls.closeDoor'), hint: t('hint') }}
    />
  );
}
