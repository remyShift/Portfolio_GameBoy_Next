import type { Metadata } from 'next';
import type { Locale } from '@/types/locale';
import type { SitePage } from './addresses';
import { pageUrl, translatedHomes } from './siteUrls';
import { iconOf } from './tabIcons';

export interface PageWords {
  title: string;
  description: string;
  /** What the image of the card shows, for who cannot see it. */
  sharingImage: string;
}

interface Page {
  /** For the tab and for search engines. */
  words: PageWords;
  /** For social networks, under the link. */
  card: PageWords & { of: SitePage };
  /** Of the tab. Without it, the one of the layout. */
  icon?: SitePage;
}

/** What robots and the tab read on a page. The home page is the only one for search engines (ADR 0002). */
export function pageMetadata({ words, card, icon }: Page, locale: Locale): Metadata {
  const { title, description, of } = card;
  const image = sharingImageOf(of, locale);

  return {
    title: words.title,
    description: words.description,
    ...(icon && { icons: { icon: iconOf(icon) } }),
    alternates: { canonical: pageUrl('wheel', locale), ...(of === 'wheel' && { languages: translatedHomes() }) },
    openGraph: {
      title,
      description,
      // Why not the canonical address: some networks read this one again for the image.
      url: pageUrl(of, locale),
      siteName: 'remyShift',
      images: [{ url: image, width: 1200, height: 630, alt: card.sharingImage }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

function sharingImageOf(page: SitePage, locale: Locale): string {
  const images: Record<SitePage, string> = {
    gameboy: 'sharing.jpg',
    'door-to-door': 'sharing-door-to-door.jpg',
    sneakers: 'sharing-sneakers.jpg',
    shift24: 'sharing-shift24.jpg',
    wheel: `sharing-wheel-${locale}.jpg`,
  };
  return `/assets/img/${images[page]}`;
}
