import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { EMAIL_ADDRESS, TALK_VIDEO_URL } from '../mountain/facts';
import type { Mountain } from '../mountain/mountain';

/** Does outside the console what the visitor asked for on its screen. The cartridges answer for the projects. */
export function useRequests({ onRequest }: Mountain) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(
    () =>
      onRequest(({ kind }) => {
        if (kind === 'watch-talk') openOnceAllowed(TALK_VIDEO_URL);
        if (kind === 'write-email') window.location.assign(`mailto:${EMAIL_ADDRESS}`);
        if (kind === 'change-language') {
          const otherLocale = routing.locales.find((candidate) => candidate !== locale) ?? locale;
          router.replace(pathname, { locale: otherLocale, scroll: false });
        }
      }),
    [onRequest, locale, router, pathname],
  );
}

/** Why: a button of the console acts as soon as a finger is down, when a phone still refuses to open a tab. */
function openOnceAllowed(url: string) {
  const open = () => window.open(url, '_blank', 'noopener');
  if (navigator.userActivation?.isActive) open();
  else window.addEventListener('click', open, { once: true });
}
