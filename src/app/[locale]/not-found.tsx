import { useTranslations } from 'next-intl';
import '../not-found.css';

export default function NotFound() {
  const t = useTranslations();

  return (
    <div className="flex h-screen items-center justify-center">
      <h1 className="animate-blink font-pressStart2P text-base font-bold text-slate-50 sm:text-lg md:text-2xl lg:text-4xl">
        {t('notFound')}
      </h1>
    </div>
  );
}
