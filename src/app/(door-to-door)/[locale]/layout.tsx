import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import LanguageProvider from '@/language/LanguageProvider';
import { iconOf } from '@/lib/tabIcons';
import { SITE_URL } from '@/lib/siteUrls';
import { londrinaSolid } from '@/portfolios/door-to-door/fonts';
import '@/portfolios/door-to-door/door-to-door.css';
import type { Locale } from '@/types/locale';
import PageHistory from '@/wheel/PageHistory';
import WheelView from '@/wheel/WheelView';

type Params = Promise<{ locale: string }>;

// Why: an address with a dot skips the proxy and lands here as a language. Only those of the site have pages.
export const dynamicParams = false;

// Why: what the pages say of Rémy's availability changes on a day, without any deployment. In seconds.
export const revalidate = 3600;

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: iconOf('door-to-door') },
};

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

  return (
    <html lang={locale} className={`${londrinaSolid.variable} font-hand font-black`}>
      <body className="text-ink bg-white">
        <WheelView />
        <PageHistory />
        <LanguageProvider locale={locale as Locale}>{children}</LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
