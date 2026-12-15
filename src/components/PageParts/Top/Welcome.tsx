import Image from 'next/image';
import { LuUser, LuFileText, LuPhone, LuSettings, LuArrowRight } from 'react-icons/lu';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

const ICON_CLASS = 'w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8';
const LINK_CLASS = 'flex items-center gap-2 py-1.5 font-pressStart2P text-pixel-nav hover:underline';

export default async function WelcomePage() {
  const t = await getTranslations('nav');
  const tWelcome = await getTranslations('welcome');

  return (
    <div className="flex h-full w-full flex-row justify-between">
      <h1 className="sr-only">{tWelcome('srOnly')}</h1>

      <nav className="relative z-1 flex h-full w-1/3 flex-col items-center justify-center">
        <ul className="flex flex-col gap-4 pl-2 sm:gap-6 md:gap-10 lg:gap-14">
          <li>
            <Link href="/about" className={LINK_CLASS}>
              <LuUser aria-hidden="true" className={ICON_CLASS} />
              {t('about')}
            </Link>
          </li>
          <li>
            <Link href="/projects" className={LINK_CLASS}>
              <LuFileText aria-hidden="true" className={ICON_CLASS} />
              {t('projects')}
            </Link>
          </li>
          <li>
            <Link href="/contact" className={LINK_CLASS}>
              <LuPhone aria-hidden="true" className={ICON_CLASS} />
              {t('contact')}
            </Link>
          </li>
          <li>
            <Link href="/settings" className={LINK_CLASS}>
              <LuSettings aria-hidden="true" className={ICON_CLASS} />
              {t('settings')}
            </Link>
          </li>
        </ul>
      </nav>

      <div className="relative z-1 flex h-full w-1/3 flex-col items-center justify-end">
        <div className="flex w-full flex-col items-center gap-1 pb-1">
          <p className="font-pressStart2P text-pixel-nav">{tWelcome('name')}</p>
          <LuArrowRight aria-hidden="true" className="h-3 w-3 rotate-90 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
          <Image
            src="/assets/img/MeAvatar.webp"
            alt="Avatar de Rémy"
            width={180}
            height={140}
            priority
            className="mx-auto h-auto w-[45%] object-contain lg:w-[30%]"
          />
        </div>
      </div>
    </div>
  );
}
