'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="mb-1 flex w-full flex-row flex-wrap items-center justify-center gap-x-2 px-2 text-center text-[0.5rem] sm:text-[0.55rem] md:mb-0 md:text-[0.6rem] lg:text-[0.65rem]">
      <p>{t('copyright')}</p>
      <p>{t('made')}</p>
    </footer>
  );
}
