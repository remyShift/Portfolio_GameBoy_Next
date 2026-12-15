'use client';

import { usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { buildBreadcrumb } from '@/lib/navigation';
import { useIsValidPath } from '@/hooks/useIsValidPath';

export default function ScreenHeader() {
  const pathname = usePathname();
  const t = useTranslations('breadcrumb');
  const tBattery = useTranslations('battery');
  const breadcrumbLinks = buildBreadcrumb(pathname, t('home'));
  const batteryStatus = useIsValidPath() ? tBattery('full') : tBattery('empty');

  return (
    <header className="relative z-1 flex justify-between">
      <div className="flex">
        {breadcrumbLinks.map((link, index) => (
          <div key={index} className="flex items-center gap-0.5 md:gap-2">
            {link}
            {index < breadcrumbLinks.length - 1 && (
              <span className="mr-1 font-gillSans text-[0.6rem] font-bold text-greyTextInfo sm:text-xs md:text-base lg:text-xl">
                {' '}
                &gt;{' '}
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="font-gillSans text-[0.6rem] font-bold text-greyTextInfo sm:text-xs md:text-base lg:text-xl">
        {batteryStatus}
      </p>
    </header>
  );
}
