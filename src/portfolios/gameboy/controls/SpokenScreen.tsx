import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';
import { spokenTextOf } from '../mountain/spokenText';

/** The screen is a picture: this says what it shows, for those who cannot see it. */
export default function SpokenScreen({ gameBoy }: { gameBoy: GameBoy }) {
  const shown = useObservable(gameBoy.mountain.screen);
  const { isLit } = useObservable(gameBoy.screen);
  return (
    <p role="status" className="sr-only">
      {isLit && spokenTextOf(shown, gameBoy.copy)}
    </p>
  );
}
