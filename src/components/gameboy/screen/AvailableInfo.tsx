'use client';

import { useIsValidPath } from '@/hooks/useIsValidPath';
import { useTranslations } from 'next-intl';

export default function AvailableInfo() {
  const isAvailable = useIsValidPath();
  const t = useTranslations();

  return (
    <div className="mb-1 flex justify-center">
      <p
        className={`font-gillSans text-[0.6rem] font-bold text-greyTextInfo sm:text-xs md:text-base lg:text-xl ${isAvailable ? '' : 'line-through'}`}
      >
        {t('available')}
      </p>
    </div>
  );
}
