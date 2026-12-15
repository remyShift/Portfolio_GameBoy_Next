import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale, getTranslations, getMessages } from 'next-intl/server';
import { Toaster } from 'sonner';
import AudioDiagnostics from '@/components/AudioDiagnostics';
import GameBoy from '@/components/gameboy/GameBoy';
import MusicPlayer from '@/components/MusicPlayer';
import NavClickSound from '@/components/NavClickSound';
import PixelCursor from '@/components/PixelCursor';
import { routing } from '@/i18n/routing';
import { EARLY_AUDIO_UNLOCK_SCRIPT } from '@/lib/audioUnlockScript';
import { SITE_URL } from '@/lib/siteUrls';
import { gillSans, pressStart2P } from '../fonts';
import '../globals.css';

type Params = Promise<{ locale: string }>;

const SITE_TITLE = 'Portfolio remyShift';
const THUMBNAIL_URL = '/assets/img/thumbnail-og.png';

// Why: an address with a dot skips the proxy and lands here as a language, such as /nope.txt.
// Only the languages of the site have pages, anything else is a 404.
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: '#5c1a27',
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const sharedDescription = t('ogDescription');

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_TITLE,
      template: `%s | ${SITE_TITLE}`,
    },
    description: t('home.description'),
    icons: {
      icon: '/assets/icons/gameboy.ico',
    },
    openGraph: {
      title: SITE_TITLE,
      description: sharedDescription,
      siteName: 'remyshift',
      images: [
        {
          url: THUMBNAIL_URL,
          width: 1200,
          height: 630,
          alt: 'portfolio thumbnail',
        },
      ],
      locale: locale === 'fr' ? 'fr-FR' : 'en-US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_TITLE,
      description: sharedDescription,
      images: [THUMBNAIL_URL],
    },
    keywords: ['portfolio', 'dev', 'developer', 'développeur', 'remyshift'],
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Params;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, messages] = await Promise.all([getTranslations({ locale }), getMessages()]);

  return (
    <html lang={locale} className={`${pressStart2P.variable} ${gillSans.variable} h-dvh font-gillSans`}>
      <Analytics />
      <body className="h-full w-full">
        {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own script, it must run before the bundle (audioUnlockScript.ts) */}
        <script dangerouslySetInnerHTML={{ __html: EARLY_AUDIO_UNLOCK_SCRIPT }} />
        <NextIntlClientProvider messages={messages}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-black focus:px-3 focus:py-2 focus:text-white"
          >
            {t('skipLink')}
          </a>
          <GameBoy>{children}</GameBoy>
          <MusicPlayer />
        </NextIntlClientProvider>
        <Toaster position="top-center" richColors />
        <SpeedInsights />
        <NavClickSound />
        <AudioDiagnostics />
        <PixelCursor />
      </body>
    </html>
  );
}
