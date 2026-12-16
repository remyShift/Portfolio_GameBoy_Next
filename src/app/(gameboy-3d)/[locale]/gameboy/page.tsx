import HomePage from '../page';
import { portfolioMetadata } from '@/app/metadata';
import type { Locale } from '@/types/locale';

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { locale } = await params;
  return portfolioMetadata('gameboy', locale as Locale);
}

/** The GameBoy for the link that names it: the same page as at the bare address, shared with its own card (ADR 0002). */
export default function GameBoyPage({ params }: { params: Params }) {
  return <HomePage params={params} />;
}
