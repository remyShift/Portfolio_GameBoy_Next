import type { Viewport } from 'next';
import './globals.css';
import { Press_Start_2P } from 'next/font/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from 'sonner';
import localFont from 'next/font/local';
import { getLocale } from 'next-intl/server';
import AudioDiagnostics from '@/components/AudioDiagnostics';
import NavClickSound from '@/components/NavClickSound';
import { EARLY_AUDIO_UNLOCK_SCRIPT } from '@/lib/audioUnlockScript';
import PixelCursor from '@/components/PixelCursor';
import { Analytics } from '@vercel/analytics/next';

const gillSans = localFont({
  src: [
    {
      path: '../../public/fonts/GillSans/GillSansC.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/GillSans-Bold/GillSansC-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../../public/fonts/GillSans-Italic/GillSansC-Italic.ttf',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../../public/fonts/GillSans-BoldItalic/GillSansC-BoldItalic.ttf',
      weight: '700',
      style: 'italic',
    },
  ],
  variable: '--font-gillSans',
});

const pressStart2P = Press_Start_2P({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pressStart2P',
});

export const viewport: Viewport = {
  themeColor: '#5c1a27',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${pressStart2P.variable} ${gillSans.variable} h-dvh font-gillSans`}>
      <Analytics />
      <body className="h-full w-full">
        {/* Why: contenu litteral du depot, aucune donnee externe — seul moyen
				    d'executer du code avant le bundle, cf. audioUnlockScript.ts */}
        {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml */}
        <script dangerouslySetInnerHTML={{ __html: EARLY_AUDIO_UNLOCK_SCRIPT }} />
        {children}
        <Toaster position="top-center" richColors />
        <SpeedInsights />
        <NavClickSound />
        <AudioDiagnostics />
        <PixelCursor />
      </body>
    </html>
  );
}
