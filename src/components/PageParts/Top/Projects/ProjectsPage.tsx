import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { LuChartColumnBig } from 'react-icons/lu';
import { useTranslations } from 'next-intl';
import PageTitle from '@/components/PageParts/Top/PageTitle';

export default function ProjectsPage() {
  const t = useTranslations('projects');
  return (
    <div className="flex h-full w-full flex-col">
      <PageTitle className="pt-6 text-xs sm:pt-8 sm:text-base md:pt-10 md:text-2xl lg:pt-12 lg:text-3xl">
        {t('title')}
      </PageTitle>

      <div className="flex min-h-0 w-full flex-1 flex-row justify-between">
        <nav className="flex w-1/3 flex-col items-center justify-center">
          <ul className="ml-2 flex flex-col gap-4 sm:gap-6 md:gap-10 lg:gap-14">
            <li>
              <Link
                href="/projects/fun-stats"
                className="flex items-center gap-3 py-1.5 font-pressStart2P text-pixel-nav hover:underline"
              >
                <LuChartColumnBig aria-hidden="true" className="h-4 w-4 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                Fun Stats
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex w-1/3 flex-col items-center justify-center gap-1">
          <Image
            src="/assets/gif/boyWorking.gif"
            alt=""
            aria-hidden="true"
            width={200}
            height={200}
            unoptimized
            className="mt-12 mr-6 h-auto w-auto"
          />
        </div>
      </div>
    </div>
  );
}
