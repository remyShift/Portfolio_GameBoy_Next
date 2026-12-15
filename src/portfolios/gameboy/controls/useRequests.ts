import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { createAfterClick } from '@/scene/afterClick';
import { EMAIL_ADDRESS, TALK_VIDEO_URL } from '../mountain/facts';
import type { Mountain } from '../mountain/mountain';

/** Does outside the console what the visitor asked for on its screen. The cartridges answer for the projects. */
export function useRequests({ onRequest }: Mountain) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const afterClick = createAfterClick();
    const stopListening = onRequest(({ kind }) => {
      if (kind === 'watch-talk') afterClick.run(() => window.open(TALK_VIDEO_URL, '_blank', 'noopener'));
      if (kind === 'write-email') afterClick.run(() => window.location.assign(`mailto:${EMAIL_ADDRESS}`));
      if (kind === 'change-language') {
        const otherLocale = routing.locales.find((candidate) => candidate !== locale) ?? locale;
        router.replace(pathname, { locale: otherLocale, scroll: false });
      }
    });
    return () => {
      stopListening();
      afterClick.stop();
    };
  }, [onRequest, locale, router, pathname]);
}
