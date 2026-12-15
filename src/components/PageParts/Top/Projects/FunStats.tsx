import { useTranslations } from 'next-intl';
import PageTitle from '@/components/PageParts/Top/PageTitle';

const LEFT_ENTRIES = [
  { key: 'demos', count: 9, hideOnMobile: false },
  { key: 'xp', count: 1603, hideOnMobile: false },
  { key: 'push', count: 129, hideOnMobile: true },
  { key: 'commits', count: 129, hideOnMobile: false },
] as const;

const RIGHT_ENTRIES = [
  { key: 'bugs', count: 209, hideOnMobile: false },
  { key: 'tests', count: 452, hideOnMobile: false },
  { key: 'days', count: 751, hideOnMobile: true },
  { key: 'projects', count: 12, hideOnMobile: false },
] as const;

const ITEM_BASE_CLASS = 'font-pressStart2P text-pixel-nav';

export default function FunStats() {
  const t = useTranslations('funStats');

  return (
    <div className="flex h-full w-full flex-col">
      <PageTitle className="pt-6 text-xs sm:pt-8 sm:text-base md:pt-10 md:text-2xl lg:pt-12 lg:text-3xl">
        {t('title')}
      </PageTitle>

      <div className="flex min-h-0 w-full flex-1 flex-row">
        <ul className="flex w-1/3 flex-col justify-center gap-3 sm:gap-6 md:gap-10 lg:gap-14">
          {LEFT_ENTRIES.map(({ key, count, hideOnMobile }) => (
            <li
              key={key}
              className={`${ITEM_BASE_CLASS} ml-2 md:ml-4 lg:ml-6 ${hideOnMobile ? 'hidden md:block' : ''}`}
            >
              {t(`entries.${key}`, { count })}
            </li>
          ))}
        </ul>

        <div className="w-1/3" aria-hidden="true" />

        <ul className="flex w-1/3 flex-col items-end justify-center gap-4 sm:gap-6 md:gap-10 lg:gap-14">
          {RIGHT_ENTRIES.map(({ key, count, hideOnMobile }) => (
            <li
              key={key}
              className={`${ITEM_BASE_CLASS} mr-2 md:mr-4 lg:mr-6 ${hideOnMobile ? 'hidden md:block' : ''}`}
            >
              {t(`entries.${key}`, { count })}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
