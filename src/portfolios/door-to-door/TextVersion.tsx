import { useLocale } from 'next-intl';
import { EMAIL_ADDRESS } from '@/content/facts';
import { Link } from '@/i18n/navigation';
import { otherLocaleThan } from '@/i18n/routing';
import { useLinkFocus } from '@/scene/useLinkFocus';
import type { FloorsCopy } from './floorCopy';
import { FLOORS } from './looks';

interface TextVersionProps {
  floors: FloorsCopy;
  otherLanguage: string;
  /** On the page when the building cannot be. Otherwise only search engines and screen readers find it. */
  isShown: boolean;
}

// Without JavaScript the building never comes, and nothing can tell: the style sheet shows the text by itself.
const HIDDEN_BY_THE_BUILDING = 'sr-only noscript:not-sr-only';

/** Everything that the doors tell, in the same words, from the first floor to the last. */
export default function TextVersion({ floors, otherLanguage, isShown }: TextVersionProps) {
  const focus = useLinkFocus({ isShown });
  const otherLocale = otherLocaleThan(useLocale());

  return (
    <div className={isShown ? undefined : HIDDEN_BY_THE_BUILDING}>
      <div className="mx-auto max-w-prose px-6 pb-16 text-xl leading-snug font-normal [&_a]:inline-block [&_a]:py-2 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:text-3xl [&_h2]:font-black [&_p]:mt-2">
        {FLOORS.map((floor) => {
          const { name, story } = floors[floor];
          return (
            <section key={floor}>
              <h2>{name}</h2>
              <p>{story.dates}</p>
              {[story.hook, ...story.paragraphs].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {story.stack && <p>{story.stack}</p>}
              {story.link && (
                <a href={story.link.url} {...focus}>
                  {story.link.label}
                </a>
              )}
            </section>
          );
        })}
        <a href={`mailto:${EMAIL_ADDRESS}`} {...focus}>
          {EMAIL_ADDRESS}
        </a>
        <p>
          <Link href="/door-to-door" locale={otherLocale} lang={otherLocale} prefetch={false} {...focus}>
            {otherLanguage}
          </Link>
        </p>
      </div>
    </div>
  );
}
