import { getTranslations, setRequestLocale } from 'next-intl/server';
import DoorToDoorPage from '../page';
import { wheelMetadata } from '@/app/metadata';
import WheelPage from '@/app/WheelPage';
import { iconOf } from '@/lib/pageMetadata';
import type { Locale } from '@/types/locale';
import { firstVisitWords } from '@/wheel/firstVisitWords';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return wheelMetadata(locale as Locale);
}

/** The home page of who comes for the first time, when the server draws this portfolio. */
export default async function FirstVisitPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'doorToDoor' });
  const tab = { title: t('title'), icon: iconOf('door-to-door') };

  return (
    <WheelPage portfolio="door-to-door" tab={tab} words={await firstVisitWords(locale as Locale)}>
      <DoorToDoorPage params={params} />
    </WheelPage>
  );
}
