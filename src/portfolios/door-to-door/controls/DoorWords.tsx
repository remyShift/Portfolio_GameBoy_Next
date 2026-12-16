import type { ReactNode } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { FloorCopy, FloorsCopy, StageLabels } from '../floorCopy';
import type { Tour } from '../tour';
import Invitation from './Invitation';
import StorySheet from './StorySheet';

interface DoorWordsProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'readMore' | 'closeStory' | 'invitation'>;
}

/** What a door has to say once it has answered, under it: a hook, then the rest of the story on a sheet or an address. */
export default function DoorWords({ tour, floors, labels }: DoorWordsProps) {
  const reading = useObservable(tour.reading);
  if (!reading) return null;

  const { name, story } = floors[reading.floor];
  return (
    <div
      key={reading.floor}
      className="border-ink pointer-events-auto border-4 bg-white portrait:w-full portrait:max-w-md landscape:absolute landscape:bottom-3 landscape:left-3 landscape:w-64 landscape:lg:w-96"
    >
      {reading.floor === 'your-place' ? (
        <>
          <Hook name={name} story={story} nameClassName={GIVES_WAY_TO_THE_ADDRESS} />
          <Invitation labels={labels.invitation} />
        </>
      ) : (
        <>
          <Hook name={name} story={story}>
            <ReadMore name={name} label={labels.readMore} onPress={tour.openSheet} />
          </Hook>
          <StorySheet
            floor={floors[reading.floor]}
            isOpen={reading.isSheetOpen}
            closeLabel={labels.closeStory}
            onClose={tour.closeSheet}
          />
        </>
      )}
    </div>
  );
}

// Why: on a small iPhone, all of it would leave no room for the last door. Its name is on its plate, and its date in
// the hook. See SHORT_SCREEN in the scene.
const GIVES_WAY_TO_THE_ADDRESS = 'portrait:[@container_stage_(height<700px)]:hidden';

interface HookProps extends Pick<FloorCopy, 'name' | 'story'> {
  nameClassName?: string;
  /** What comes after its words, on the same line. */
  children?: ReactNode;
}

function Hook({ name, story, nameClassName = '', children }: HookProps) {
  return (
    <div className="relative px-3 pt-1 pb-2">
      <p className={`flex flex-wrap items-baseline justify-between gap-x-3 ${nameClassName}`}>
        <span className="text-2xl">{name}</span>
        <span className="font-normal">{story.dates}</span>
      </p>
      <p className="text-lg leading-snug font-normal">
        <span>{story.hook}</span> {children}
      </p>
    </div>
  );
}

interface ReadMoreProps {
  /** The floor it is about, for who only hears the button. */
  name: string;
  label: string;
  onPress: () => void;
}

/** All the words of the hook can be pressed, not only these ones: a finger needs the room. */
function ReadMore({ name, label, onPress }: ReadMoreProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${label}, ${name}`}
      className="after:focus-visible:outline-ink bg-accent border-ink cursor-pointer touch-manipulation border-2 px-2 font-black whitespace-nowrap outline-none after:absolute after:inset-0 after:focus-visible:outline-4 after:focus-visible:-outline-offset-4"
      onClick={onPress}
    >
      {label}
    </button>
  );
}
