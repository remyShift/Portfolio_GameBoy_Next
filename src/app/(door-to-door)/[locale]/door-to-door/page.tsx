import { getTranslations, setRequestLocale } from 'next-intl/server';
import { portfolioMetadata } from '@/app/metadata';
import { EMAIL_ADDRESS } from '@/content/facts';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import DoorToDoorStage, { type StageWords } from '@/portfolios/door-to-door/DoorToDoorStage';
import type { FloorsCopy, StageLabels } from '@/portfolios/door-to-door/floorCopy';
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

  return <DoorToDoorStage words={await inEveryLanguage(stageWordsIn)} />;
}

async function stageWordsIn(locale: Locale): Promise<StageWords> {
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });
  return {
    title: t('title'),
    unavailableMessage: t('unavailable'),
    floors: await floorsIn(locale),
    labels: await labelsIn(locale),
  };
}

async function floorsIn(locale: Locale): Promise<FloorsCopy> {
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });
  const stories = storiesIn(locale);

  return recordOfFloors((floor, number) => {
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
}

async function labelsIn(locale: Locale): Promise<StageLabels> {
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
