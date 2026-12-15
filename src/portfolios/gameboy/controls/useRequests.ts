import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { createAfterClick } from '@/scene/afterClick';
import type { GameBoy } from '../gameBoy';

/** Does outside the console what the visitor asked for on its screen. */
export function useRequests({ mountain, cartridges }: GameBoy) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const afterClick = createAfterClick();
    const openTab = (url: string) => afterClick.run(() => window.open(url, '_blank', 'noopener'));
    const stopListeningToLinks = cartridges.onOpenLink((project) => {
      const { link } = PROJECTS[project];
      if (link) openTab(link);
    });
    const stopListening = mountain.onRequest(({ kind }) => {
      if (kind === 'watch-talk') openTab(TALK_VIDEO_URL);
      if (kind === 'write-email') afterClick.run(() => window.location.assign(`mailto:${EMAIL_ADDRESS}`));
      if (kind === 'change-language') {
        const otherLocale = routing.locales.find((candidate) => candidate !== locale) ?? locale;
        router.replace(pathname, { locale: otherLocale, scroll: false });
      }
    });
    return () => {
      stopListening();
      stopListeningToLinks();
      afterClick.stop();
    };
  }, [mountain, cartridges, locale, router, pathname]);
}
