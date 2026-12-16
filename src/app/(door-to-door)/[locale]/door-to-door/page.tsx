import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { EMAIL_ADDRESS } from '@/content/facts';
import { pageUrl, sharedUrl } from '@/lib/siteUrls';
import DoorToDoorStage from '@/portfolios/door-to-door/DoorToDoorStage';
import type { StageLabels } from '@/portfolios/door-to-door/floorCopy';
import { recordOfFloors } from '@/portfolios/door-to-door/looks';
import { storiesIn } from '@/portfolios/door-to-door/stories';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

const SHARING_IMAGE = '/assets/img/sharing-door-to-door.jpg';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });
  const title = t('title');
  const description = t('description');

  return {
    title,
    description,
    // Why: search engines only know the GameBoy for now, and this page answers under the same address (ADR 0002).
    alternates: { canonical: pageUrl('/', locale) },
    openGraph: {
      title,
      description,
      // Why: some networks read this address again for the image, without any cookie.
      url: sharedUrl('door-to-door', locale),
      siteName: 'remyShift',
      images: [{ url: SHARING_IMAGE, width: 1200, height: 630, alt: t('sharingImage') }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [SHARING_IMAGE] },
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
