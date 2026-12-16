import type { Metadata } from 'next';
import type { Locale } from '@/types/locale';
import type { Portfolio } from './portfolioChoice';
import { pageUrl, sharedUrl } from './siteUrls';

/** What has an icon, and a card where its link is shared. */
type Shared = Portfolio | 'wheel';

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
  card: PageWords & { of: Shared };
  /** Of the tab. Without it, the one of the layout. */
  icon?: Shared;
}

/** What robots and the tab read on a page. Each one answers under the address of the home page, the only canonical one. */
export function pageMetadata({ words, card, icon }: Page, locale: Locale): Metadata {
  const { title, description, of } = card;
  const image = sharingImageOf(of, locale);

  return {
    title: words.title,
    description: words.description,
    ...(icon && { icons: { icon: iconOf(icon) } }),
    alternates: { canonical: pageUrl('/', locale) },
    openGraph: {
      title,
      description,
      // Why the name of the portfolio: some networks read this address again for the image, without any cookie.
      url: of === 'wheel' ? pageUrl('/', locale) : sharedUrl(of, locale),
      siteName: 'remyShift',
      images: [{ url: image, width: 1200, height: 630, alt: card.sharingImage }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export function iconOf(shared: Shared): string {
  return `/assets/icons/${shared}.ico`;
}

function sharingImageOf(shared: Shared, locale: Locale): string {
  const images: Record<Shared, string> = {
    gameboy: 'sharing.jpg',
    'door-to-door': 'sharing-door-to-door.jpg',
    wheel: `sharing-wheel-${locale}.jpg`,
  };
  return `/assets/img/${images[shared]}`;
}
