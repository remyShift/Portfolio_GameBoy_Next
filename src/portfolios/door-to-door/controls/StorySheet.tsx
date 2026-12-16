import { type MouseEvent, useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { EMAIL_ADDRESS } from '@/content/facts';
import type { FloorCopy } from '../floorCopy';
import type { Story } from '../stories';

interface StorySheetProps {
  floor: FloorCopy;
  isOpen: boolean;
  closeLabel: string;
  /** Where the visitor can write to Rémy. */
  writeLabel: string | null;
  onClose: () => void;
}

const SHEET =
  'border-ink text-ink pointer-events-auto fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain border-t-4 bg-white backdrop:bg-ink/50 sm:top-0 sm:m-auto sm:max-w-xl sm:border-4';
const SLIDE =
  'motion-safe:translate-y-full motion-safe:transition-[translate,display,overlay] motion-safe:transition-discrete motion-safe:duration-300 motion-safe:open:translate-y-0 motion-safe:starting:open:translate-y-full motion-safe:sm:translate-y-dvh motion-safe:sm:starting:open:translate-y-dvh';

/** The only orange of the sheet: what can be done once the story is read. */
const ACTION =
  'border-ink bg-accent focus-visible:outline-ink min-h-12 content-center border-4 px-4 py-2 text-center font-black focus-visible:outline-4 focus-visible:outline-offset-4';
// The pictures are all as wide and as high: 4 to 3.
const PICTURE = { width: 1200, height: 900 };

/** The whole story of a floor, over the building. The browser keeps the focus in it, and gives it back. */
export default function StorySheet({ floor, isOpen, closeLabel, writeLabel, onClose }: StorySheetProps) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || sheet.open === isOpen) return;
    if (isOpen) sheet.showModal();
    else sheet.close();
  }, [isOpen]);

  const closeFromOutside = ({ target, currentTarget }: MouseEvent) => {
    // What is around the sheet belongs to it, for the browser. Its content covers the rest.
    if (target === currentTarget) onClose();
  };

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={titleId}
      className={`${SHEET} ${SLIDE}`}
      onClose={onClose}
      onClick={closeFromOutside}
    >
      <div className="pb-[env(safe-area-inset-bottom)]">
        <header className="border-ink sticky top-0 z-10 flex items-stretch justify-between border-b-4 bg-white">
          <h2 id={titleId} className="content-center px-4 py-2 text-3xl leading-none">
            {floor.name}
          </h2>
          <button
            type="button"
            className="border-ink focus-visible:outline-ink h-14 cursor-pointer touch-manipulation border-l-4 px-4 text-xl focus-visible:outline-4 focus-visible:-outline-offset-4"
            onClick={onClose}
          >
            {closeLabel}
          </button>
        </header>
        <StoryInFull story={floor.story} writeLabel={writeLabel} />
      </div>
    </dialog>
  );
}

function StoryInFull({ story, writeLabel }: { story: Story } & Pick<StorySheetProps, 'writeLabel'>) {
  const { dates, paragraphs, stack, link, picture } = story;

  return (
    <div className="flex flex-col gap-4 p-4 text-xl leading-snug font-normal">
      <p className="flex flex-wrap justify-between gap-x-4 font-black">
        <span>{dates}</span>
        {stack && <span>{stack}</span>}
      </p>
      {picture && (
        <Image
          {...PICTURE}
          src={picture.address}
          alt={picture.description}
          sizes="(min-width: 640px) 544px, 100vw"
          className="border-ink w-full border-4"
        />
      )}
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {link && (
        <a href={link.url} target="_blank" rel="noopener" className={ACTION}>
          {link.label}
        </a>
      )}
      {writeLabel && (
        <a href={`mailto:${EMAIL_ADDRESS}`} className={ACTION}>
          {writeLabel}
        </a>
      )}
    </div>
  );
}
