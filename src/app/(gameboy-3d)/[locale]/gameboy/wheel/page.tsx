import { setRequestLocale } from 'next-intl/server';
import HomePage from '@/app/(gameboy-3d)/[locale]/page';
import { homeMetadata } from '@/app/homeMetadata';
import WheelPage from '@/app/WheelPage';
import type { Locale } from '@/types/locale';
import { firstVisitWords } from '@/wheel/firstVisitWords';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return homeMetadata(locale as Locale);
}

/** The home page of who comes for the first time, when the server draws this portfolio. */
export default async function FirstVisitPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <WheelPage portfolio="gameboy" words={await firstVisitWords(locale as Locale)}>
      <HomePage params={params} />
    </WheelPage>
  );
}
