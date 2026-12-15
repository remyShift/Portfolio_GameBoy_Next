import { getTranslations } from 'next-intl/server';
import PageTitle from '@/components/PageParts/Top/PageTitle';
import LanguageSetting from './LanguageSetting';
import VolumeSetting from './VolumeSetting';

export default async function SettingsPage() {
  const t = await getTranslations('settings');

  return (
    <div className="flex h-full w-full flex-col">
      <PageTitle className="pt-6 text-xs sm:pt-8 sm:text-base md:pt-10 md:text-2xl lg:pt-12 lg:text-3xl">
        {t('tagline')}
      </PageTitle>

      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <div className="z-10 grid grid-cols-[auto_auto] items-center gap-x-4 gap-y-4 sm:gap-x-16 sm:gap-y-7 md:gap-x-72">
          <span className="font-pressStart2P text-[0.5rem] leading-pixel tracking-widest uppercase sm:text-xs md:text-sm">
            {t('language')}
          </span>
          <LanguageSetting />

          <span className="font-pressStart2P text-[0.5rem] leading-pixel tracking-widest uppercase sm:text-xs md:text-sm">
            {t('music')}
          </span>
          <VolumeSetting kind="music" />

          <span className="font-pressStart2P text-[0.5rem] leading-pixel tracking-widest uppercase sm:text-xs md:text-sm">
            {t('soundEffects')}
          </span>
          <VolumeSetting kind="ui" />
        </div>
      </div>
    </div>
  );
}
