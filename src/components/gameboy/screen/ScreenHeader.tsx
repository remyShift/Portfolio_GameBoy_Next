'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { breadcrumbOf } from '@/lib/navigation';
import { useIsValidPath } from '@/hooks/useIsValidPath';

const CRUMB_CLASS =
  'text-greyTextInfo font-gillSans font-bold text-[0.6rem] sm:text-xs md:text-base lg:text-xl hover:text-wine hover:underline';

export default function ScreenHeader() {
  const pathname = usePathname();
  const t = useTranslations('breadcrumb');
  const tBattery = useTranslations('battery');
  const crumbs = breadcrumbOf(pathname, t('home'));
  const batteryStatus = useIsValidPath() ? tBattery('full') : tBattery('empty');

  return (
    <header className="relative z-1 flex justify-between">
      <div className="flex">
        {crumbs.map(({ label, href }, index) => (
          <div key={href} className="flex items-center gap-0.5 md:gap-2">
            <Link href={href} className={CRUMB_CLASS}>
              {label}
            </Link>
            {index < crumbs.length - 1 && (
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
