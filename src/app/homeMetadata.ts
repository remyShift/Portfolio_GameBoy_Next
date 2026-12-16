import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { pageUrl } from '@/lib/siteUrls';
import type { Locale } from '@/types/locale';

const SHARING_IMAGE = '/assets/img/sharing.jpg';

/** What search engines and social networks read on the bare home page, whichever portfolio a visitor gets there (ADR 0002). */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'gameboy' });
  const title = t('title');
  const description = t('description');
  const address = pageUrl('/', locale);

  return {
    title,
    description,
    alternates: { canonical: address },
    openGraph: {
      title,
      description,
      url: address,
      siteName: 'remyShift',
      images: [{ url: SHARING_IMAGE, width: 1200, height: 630, alt: t('sharingImage') }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [SHARING_IMAGE] },
  };
}
