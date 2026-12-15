import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { spokenTextOf } from '../mountain/spokenText';

/** The screen is a picture: this says what it shows, for those who cannot see it. */
export default function SpokenScreen({ gameBoy: { mountain, copy } }: { gameBoy: GameBoy }) {
  const screen = useObservable(mountain.screen);
  return (
    <p role="status" className="sr-only">
      {spokenTextOf(screen, copy)}
    </p>
  );
}
