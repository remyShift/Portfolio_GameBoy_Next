import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { Link } from '@/i18n/navigation';
import { otherLocaleThan } from '@/i18n/routing';
import type { Entry, MountainCopy } from './mountain/copy';
import { offerAt, SHOWN_PROJECTS, type ShownProject } from './mountain/mountainScreen';
import { textOf } from './mountain/pages';
import { CAREER_STEPS } from './mountain/trail';

interface TextVersionProps {
  copy: MountainCopy;
  /** On the page when the console cannot be. Otherwise only search engines and screen readers find it. */
  isShown: boolean;
}

// Without JavaScript the console never comes, and nothing can tell: the style sheet shows the text by itself.
const HIDDEN_BY_THE_CONSOLE = 'sr-only noscript:not-sr-only';

/** Why: a hidden link can still be followed by a screen reader, but Tab must not land where nothing shows. */
type LinkFocus = { tabIndex?: -1 };

/** Everything that the console tells, in the same words, without its screen. */
export default function TextVersion({ copy, isShown }: TextVersionProps) {
  const hasJavaScript = useHasJavaScript();
  const focus: LinkFocus = isShown || !hasJavaScript ? {} : { tabIndex: -1 };
  const { summit, tent, radio } = copy.entries;

  return (
    <div className={isShown ? undefined : HIDDEN_BY_THE_CONSOLE}>
      <div className="mx-auto max-w-prose px-6 pb-16 font-sans leading-relaxed [&_a]:inline-block [&_a]:py-2 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:font-pixel [&_h2]:text-base [&_h2]:leading-relaxed [&_h2]:uppercase [&_h3]:mt-8 [&_h3]:font-pixel [&_h3]:text-xs [&_h3]:leading-relaxed [&_p]:mt-2">
        <h2>{summit.title}</h2>
        <Story {...summit} />
        <h2>{tent.title}</h2>
        <Story {...tent} />
        <h2>{copy.signs.trail}</h2>
        {CAREER_STEPS.map((step) => (
          <section key={step}>
            <h3>{copy.entries[step].title}</h3>
            <Story {...copy.entries[step]} />
            {offerAt(step)?.kind === 'watch-talk' && (
              <a href={TALK_VIDEO_URL} {...focus}>
                {copy.entries[step].title} ({copy.signs.watch})
              </a>
            )}
          </section>
        ))}
        <h2>{copy.projects.title}</h2>
        {SHOWN_PROJECTS.map((project) => (
          <Project key={project} project={project} copy={copy} focus={focus} />
        ))}
        <h2>{radio.title}</h2>
        <a href={`mailto:${EMAIL_ADDRESS}`} {...focus}>
          {EMAIL_ADDRESS}
        </a>
        <p>{textOf(radio.pages)}</p>
        <LanguageLink label={copy.menu.language} focus={focus} />
      </div>
    </div>
  );
}

/** False in the HTML that the server sends, true as soon as the page runs. */
function useHasJavaScript(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}

function neverChanges() {
  return () => undefined;
}

function Story({ subtitle, pages }: Entry) {
  return (
    <>
      <p>{subtitle}</p>
      <p>{textOf(pages)}</p>
    </>
  );
}

function Project({ project, copy, focus }: { project: ShownProject; copy: MountainCopy; focus: LinkFocus }) {
  const name = copy.projects[project];
  return (
    <section>
      <h3>{name}</h3>
      <p>{copy.stacks[project]}</p>
      <p>{textOf(copy.cartridges[project])}</p>
      {PROJECTS[project].link && (
        <a href={PROJECTS[project].link} {...focus}>
          {name} ({copy.links[project]})
        </a>
      )}
    </section>
  );
}

function LanguageLink({ label, focus }: { label: string; focus: LinkFocus }) {
  const otherLocale = otherLocaleThan(useLocale());
  return (
    <p>
      <Link href="/" locale={otherLocale} lang={otherLocale} prefetch={false} {...focus}>
        {label}
      </Link>
    </p>
  );
}
