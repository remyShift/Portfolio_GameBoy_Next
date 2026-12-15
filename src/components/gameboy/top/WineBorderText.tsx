'use client';

import { useTranslations } from 'next-intl';

export default function WineBorderText() {
  const t = useTranslations();
  const role = t('role');

  return (
    <div className="z-20 flex h-fit min-w-fit items-center justify-center">
      <p className="relative z-10 text-center font-gillSans text-base font-bold text-wine italic sm:text-xl md:text-2xl lg:text-3xl">
        {role}
        <span className="absolute inset-0 z-[-1] text-stroke">{role}</span>
      </p>
    </div>
  );
}
