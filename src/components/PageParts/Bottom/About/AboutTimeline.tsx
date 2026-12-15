import TimelineItems from './TimelineItems';
import Spacer from '../Spacer';
import LightButton from '@/components/gameboy/bottom/LightButton';
import Lights from '@/components/gameboy/bottom/Lights';
import SelectStart from '@/components/gameboy/bottom/SelectStart';
import Divider from '../Projects/Divider';
import { useLocale } from 'next-intl';
import { getLocalizedTimeline } from '@/lib/localizedContent';
import type { Locale } from '@/types/locale';

export default function AboutTimeline() {
  const locale = useLocale() as Locale;
  const timeline = getLocalizedTimeline(locale);

  return (
    <div className="flex h-full w-full flex-row pt-4">
      <Spacer />
      <div className="flex w-full flex-col items-center justify-center">
        <LightButton />
        <ol className="mx-auto mb-10 w-[85%] border-l-2 border-wine pt-40 md:w-auto">
          {timeline.map((item) => (
            <TimelineItems
              key={item.id}
              title={item.title}
              date={item.date}
              description={item.description}
              videoUrl={item.videoUrl}
            />
          ))}
        </ol>
        <Divider onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>⬆︎</Divider>
        <SelectStart />
      </div>
      <Lights />
    </div>
  );
}
