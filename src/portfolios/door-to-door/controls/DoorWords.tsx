import { useId } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { FloorCopy, FloorsCopy, StageLabels } from '../floorCopy';
import type { Floor } from '../looks';
import type { Tour } from '../tour';
import Invitation from './Invitation';
import StorySheet from './StorySheet';

interface DoorWordsProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'readMore' | 'closeStory' | 'invitation'>;
}

/** What a door has to say once it has answered, under it: a hook, the rest of the story on a sheet, and an address. */
export default function DoorWords({ tour, floors, labels }: DoorWordsProps) {
  const reading = useObservable(tour.reading);
  if (!reading) return null;

  const { floor, isSheetOpen } = reading;
  return (
    <div
      key={floor}
      className="border-ink pointer-events-auto border-4 bg-white portrait:w-full portrait:max-w-md landscape:absolute landscape:bottom-3 landscape:left-3 landscape:w-64 landscape:lg:w-96"
    >
      <Hook
        floor={floors[floor]}
        readMore={labels.readMore}
        onReadMore={tour.openSheet}
        className={isYourPlace(floor) ? GIVES_WAY_TO_THE_ADDRESS : ''}
      />
      {isYourPlace(floor) && <Invitation labels={labels.invitation} />}
      <StorySheet
        floor={floors[floor]}
        isOpen={isSheetOpen}
        closeLabel={labels.closeStory}
        writeLabel={isYourPlace(floor) ? labels.invitation.write : null}
        onClose={tour.closeSheet}
      />
    </div>
  );
}

interface HookProps {
  floor: FloorCopy;
  readMore: string;
  onReadMore: () => void;
  /** For the words of the hook alone, without its name and its date. */
  className: string;
}

// Why: on a small iPhone, all of it would leave no room for the last door. See SHORT_SCREEN in the scene.
const GIVES_WAY_TO_THE_ADDRESS = 'portrait:[@container_stage_(height<700px)]:hidden';

function Hook({ floor: { name, story }, readMore, onReadMore, className }: HookProps) {
  const nameId = useId();

  return (
    <div className="relative px-3 pt-1 pb-2">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span id={nameId} className="text-2xl">
          {name}
        </span>
        <span className="font-normal">{story.dates}</span>
      </p>
      <p className="text-lg leading-snug font-normal">
        <span className={className}>{story.hook} </span>{' '}
        {/* All of these words can be pressed, not only the last ones: a finger needs the room. */}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-describedby={nameId}
          className="after:focus-visible:outline-ink cursor-pointer touch-manipulation font-black whitespace-nowrap underline decoration-2 underline-offset-4 outline-none after:absolute after:inset-0 after:focus-visible:outline-4 after:focus-visible:-outline-offset-4"
          onClick={onReadMore}
        >
          {readMore}
        </button>
      </p>
    </div>
  );
}

function isYourPlace(floor: Floor): boolean {
  return floor === 'your-place';
}
