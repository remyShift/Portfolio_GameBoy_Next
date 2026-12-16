import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EMAIL_ADDRESS } from '@/content/facts';
import { pageUrl } from '@/lib/siteUrls';
import DoorToDoorStage from '@/portfolios/door-to-door/DoorToDoorStage';
import { recordOfFloors } from '@/portfolios/door-to-door/looks';
import { storiesIn } from '@/portfolios/door-to-door/stories';
import type { Locale } from '@/types/locale';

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

  const stories = storiesIn(locale as Locale);
  const floors = recordOfFloors((floor, number) => {
    const name = t(`floors.${floor}`);
    const story = stories[floor];
    const { hook } = story;
    const isYourPlace = floor === 'your-place';
    return {
      name,
      fullName: t('floor', { number, name }),
      ring: isYourPlace ? t('controls.ringAtYourPlace') : t('controls.ring', { name }),
      opened: isYourPlace
        ? t('answers.invited', { hook, address: EMAIL_ADDRESS })
        : t('answers.opened', { name, hook }),
      slammed: t('answers.slammed', { name, refusal: t('refusal'), hook }),
      story,
    };
  });

  return (
    <DoorToDoorStage
      title={t('title')}
      unavailableMessage={t('unavailable')}
      floors={floors}
      otherLanguage={t('otherLanguage')}
      labels={{
        panel: t('controls.panel'),
        closeDoor: t('controls.closeDoor'),
        hint: t('hint'),
        refusal: t('refusal'),
        readMore: t('controls.readMore'),
        closeStory: t('controls.closeStory'),
        invitation: { write: t('invitation.write'), copy: t('invitation.copy'), copied: t('invitation.copied') },
      }}
    />
  );
}
