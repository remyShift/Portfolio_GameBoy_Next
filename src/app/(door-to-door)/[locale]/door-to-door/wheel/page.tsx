import { setRequestLocale } from 'next-intl/server';
import DoorToDoorPage from '../page';
import { wheelMetadata } from '@/app/metadata';
import WheelPage from '@/app/WheelPage';
import { inEveryLanguage } from '@/language/inEveryLanguage';
import type { Locale } from '@/types/locale';
import { wheelWordsIn } from '@/wheel/wheelWordsIn';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return wheelMetadata(locale as Locale);
}

/** The home page, with the wheel, when the server draws this portfolio. */
export default async function UnderTheWheelPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <WheelPage portfolio="door-to-door" words={await inEveryLanguage(wheelWordsIn)}>
      <DoorToDoorPage params={params} />
    </WheelPage>
  );
}
