import { useTranslations } from 'next-intl';
import { FaYoutube } from 'react-icons/fa';

interface TimelineContentProps {
  title: string;
  date: string;
  description: string;
  videoUrl?: string | undefined;
}

export default function TimelineContent({ title, date, description, videoUrl }: TimelineContentProps) {
  const t = useTranslations('about');

  return (
    <div className="ml-6 flex w-full flex-col rounded-xl border-2 border-[#C6AF87] bg-wine p-4 shadow-lg shadow-black/30 md:max-w-lg md:p-6">
      <div className="mb-4 flex justify-between gap-4">
        <p className="font-gillSans text-sm font-bold text-white md:text-lg lg:text-xl">{title}</p>
        <p className="font-gillSans text-xs text-white italic md:text-base lg:text-lg">{date}</p>
      </div>
      <p className="mb-6 font-gillSans text-xs text-white lg:text-base">{description}</p>
      {videoUrl && (
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 self-start py-1.5 font-gillSans text-xs text-[#C6AF87] hover:underline lg:text-base"
        >
          <FaYoutube aria-hidden="true" className="shrink-0 text-base lg:text-xl" />
          {t('watchTalk')}
        </a>
      )}
    </div>
  );
}
