import { setRequestLocale } from 'next-intl/server';
import HomePage from '@/app/(gameboy-3d)/[locale]/page';
import { homeMetadata } from '@/app/homeMetadata';
import type { Locale } from '@/types/locale';
import { firstVisitWords } from '@/wheel/firstVisitWords';
import GameBoyFirstVisit from './GameBoyFirstVisit';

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
    <GameBoyFirstVisit words={await firstVisitWords('gameboy', locale as Locale)}>
      <HomePage params={params} />
    </GameBoyFirstVisit>
  );
}
