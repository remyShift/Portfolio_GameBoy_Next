import { setRequestLocale } from 'next-intl/server';
import DoorToDoorPage from '../page';
import { wheelMetadata } from '@/app/metadata';
import WheelPage from '@/app/WheelPage';
import { inEveryLanguage } from '@/language/inEveryLanguage';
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

  return (
    <WheelPage portfolio="door-to-door" words={await inEveryLanguage(firstVisitWords)}>
      <DoorToDoorPage params={params} />
    </WheelPage>
  );
}
