import Image from 'next/image';
import { LuArrowRight } from 'react-icons/lu';
import { getTranslations } from 'next-intl/server';
import PageTitle from '@/components/PageParts/Top/PageTitle';

const PARAGRAPH_CLASS = 'font-pressStart2P text-pretty leading-pixel text-[0.55rem] sm:text-xs md:text-base lg:text-lg';

export default async function AboutPage() {
  const t = await getTranslations('about');

  return (
    <div className="flex h-full w-full flex-col">
      <PageTitle className="pt-6 text-xs sm:pt-8 sm:text-base md:pt-10 md:text-2xl lg:pt-12 lg:text-3xl">
        {t('title')}
      </PageTitle>

      <div className="flex min-h-0 w-full flex-1 flex-row">
        <div className="ml-4 flex h-full w-3/5 flex-col md:ml-8 md:w-1/2">
          {/* Why: my-auto centers while there is room and collapses to zero when there
					    is not, unlike justify-center which spills content above the container
					    top and puts it out of reach of the scroll. */}
          <div className="my-auto flex flex-col items-start gap-4">
            <p className={PARAGRAPH_CLASS}>{t('text')}</p>
            <p className={PARAGRAPH_CLASS}>{t('text2')}</p>
          </div>
        </div>

        <div className="hidden h-full md:block md:w-1/3" aria-hidden="true" />

        <div className="flex h-full w-2/5 flex-col sm:mt-6 md:mt-0 md:w-1/3">
          <div className="my-auto flex flex-col items-center gap-1">
            <p className="font-pressStart2P text-pixel-nav">Rémy</p>
            <p className="text-center font-pressStart2P text-pixel-nav">{`26 ${t('age')}`}</p>
            <LuArrowRight aria-hidden="true" className="mb-1 h-3 w-3 rotate-90 sm:h-4 sm:w-4 lg:h-6 lg:w-6" />
            <Image
              src="/assets/img/pictureOfMe.webp"
              alt="Photo de Rémy"
              width={300}
              height={300}
              className="w-[85%] border-2 border-wine object-contain sm:w-[90%] xl:w-[75%]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
