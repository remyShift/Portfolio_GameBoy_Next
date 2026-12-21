import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import LanguageProvider from '@/language/LanguageProvider';
import { iconOf } from '@/lib/tabIcons';
import { SITE_URL } from '@/lib/siteUrls';
import { FONT_VARIABLES } from '@/portfolios/shift24/fonts';
import '@/portfolios/shift24/shift24.css';
import type { Locale } from '@/types/locale';
import PageHistory from '@/wheel/PageHistory';
import WheelView from '@/wheel/WheelView';

type Params = Promise<{ locale: string }>;

// Why: an address with a dot skips the proxy and lands here as a language. Only those of the site have pages.
export const dynamicParams = false;

// Why: what the pages say of Rémy's availability changes on a day, without any deployment. In seconds.
export const revalidate = 3600;

export const viewport: Viewport = {
  themeColor: '#07080b',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: iconOf('shift24') },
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
    <html lang={locale} className={`${FONT_VARIABLES} font-sans`}>
      <body className="bg-night text-white">
        <WheelView />
        <PageHistory />
        <LanguageProvider locale={locale as Locale}>{children}</LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
