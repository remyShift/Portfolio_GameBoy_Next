import { useObservable } from '@/scene/useObservable';
import { spokenProjectOf } from '../cartridges/spokenProject';
import type { GameBoy } from '../gameBoy';
import { spokenTextOf } from '../mountain/spokenText';

/** The screen is a picture: this says what it shows, for those who cannot see it. */
export default function SpokenScreen({ gameBoy }: { gameBoy: GameBoy }) {
  const shown = useObservable(gameBoy.mountain.screen);
  const project = useObservable(gameBoy.cartridges.screen);
  const copy = useObservable(gameBoy.copy);
  const { isLit } = useObservable(gameBoy.screen);
  return (
    <p role="status" className="sr-only">
      {isLit && (project ? spokenProjectOf(project, copy) : spokenTextOf(shown, copy))}
    </p>
  );
}
