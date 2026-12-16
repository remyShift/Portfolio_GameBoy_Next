import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { EMAIL_ADDRESS } from '@/content/facts';
import DoorToDoorStage from '@/portfolios/door-to-door/DoorToDoorStage';
import type { StageLabels } from '@/portfolios/door-to-door/floorCopy';
import { recordOfFloors } from '@/portfolios/door-to-door/looks';
import { storiesIn } from '@/portfolios/door-to-door/stories';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('door-to-door', locale as Locale);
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
      labels={await labelsIn(locale)}
    />
  );
}

async function labelsIn(locale: string): Promise<StageLabels> {
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });
  const tWheel = await getTranslations({ locale, namespace: 'wheel' });
  return {
    menu: t('controls.menu'),
    panel: t('controls.panel'),
    otherLanguage: t('otherLanguage'),
    wheel: tWheel('link'),
    closeDoor: t('controls.closeDoor'),
    hint: t('hint'),
    refusal: t('refusal'),
    readMore: t('controls.readMore'),
    closeStory: t('controls.closeStory'),
    invitation: { write: t('invitation.write'), copy: t('invitation.copy'), copied: t('invitation.copied') },
  };
}
