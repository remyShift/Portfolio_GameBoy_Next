import { setRequestLocale } from 'next-intl/server';
import DoorToDoorPage from '../page';
import { homeMetadata } from '@/app/homeMetadata';
import type { Locale } from '@/types/locale';
import { firstVisitWords } from '@/wheel/firstVisitWords';
import DoorToDoorFirstVisit from './DoorToDoorFirstVisit';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return homeMetadata(locale as Locale);
}

/** The home page of who comes for the first time, when the draw gives this portfolio. */
export default async function FirstVisitPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <DoorToDoorFirstVisit words={await firstVisitWords('door-to-door', locale as Locale)}>
      <DoorToDoorPage params={params} />
    </DoorToDoorFirstVisit>
  );
}
