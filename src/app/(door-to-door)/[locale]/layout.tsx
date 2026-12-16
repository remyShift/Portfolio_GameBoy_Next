import type { Metadata, Viewport } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { SITE_URL } from '@/lib/siteUrls';
import { londrinaSolid } from '@/portfolios/door-to-door/fonts';
import '@/portfolios/door-to-door/door-to-door.css';

type Params = Promise<{ locale: string }>;

// Why: an address with a dot skips the proxy and lands here as a language. Only those of the site have pages.
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

// Built in production on a hidden address until the wheel can pick it (ADR 0001 and 0002).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  robots: { index: false, follow: false },
  icons: { icon: '/assets/icons/gameboy.ico' },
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
    <html lang={locale} className={`${londrinaSolid.variable} font-hand`}>
      <body className="text-ink bg-white">{children}</body>
    </html>
  );
}
