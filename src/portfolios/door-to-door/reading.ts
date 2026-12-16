import { createObservable, type Observed } from '@/scene/observable';
import type { Answer } from './doorbell';
import type { Floor } from './looks';

/** The words of a door: a hook that leaves the room in view, then the whole story on a sheet over it. */
export interface Reading {
  floor: Floor;
  isSheetOpen: boolean;
}

export interface Reader {
  /** Nothing until a door has answered, and nothing again once the visitor leaves it or closes it. */
  reading: Observed<Reading | null>;
  openSheet: () => void;
  closeSheet: () => void;
}

/** Follows the answers of the doors: each of them has something to read, even the one that was slammed. */
export function createReading(answer: Observed<Answer | null>): Reader {
  const reading = createObservable<Reading | null>(null);
  const turnSheet = ({ isSheetOpen }: Pick<Reading, 'isSheetOpen'>) => {
    const current = reading.get();
    if (current && current.isSheetOpen !== isSheetOpen) reading.set({ ...current, isSheetOpen });
  };

  answer.subscribe(() => {
    const answered = answer.get();
    reading.set(answered && { floor: answered.floor, isSheetOpen: false });
  });

  return {
    reading,
    openSheet: () => turnSheet({ isSheetOpen: true }),
    closeSheet: () => turnSheet({ isSheetOpen: false }),
  };
}
