import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { usePathname, useRouter } from '@/i18n/navigation';
import { otherLocaleThan } from '@/i18n/routing';
import { linkToTheWheel } from '@/lib/portfolioLinks';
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
      if (kind === 'write-email') afterClick.run(() => void writeEmail(mountain.confirmCopy));
      if (kind === 'change-language') {
        router.replace(pathname, { locale: otherLocaleThan(locale), scroll: false });
      }
      if (kind === 'leave-for-the-wheel') window.location.assign(linkToTheWheel('gameboy'));
    });
    return () => {
      stopListening();
      stopListeningToLinks();
      afterClick.stop();
    };
  }, [mountain, cartridges, locale, router, pathname]);
}

/** Copies the address too: without a mail app, opening one does nothing. */
async function writeEmail(onCopy: () => void) {
  try {
    // Why: waited for, because a browser copies nothing once the mail app has taken the focus.
    await navigator.clipboard.writeText(EMAIL_ADDRESS);
    onCopy();
  } catch {
    // The browser refuses the clipboard: the address stays on the screen, and the mail app still opens.
  }
  window.location.assign(`mailto:${EMAIL_ADDRESS}`);
}
