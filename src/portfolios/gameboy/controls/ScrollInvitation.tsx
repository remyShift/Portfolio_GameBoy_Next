import { useObservable } from '@/scene/useObservable';
import type { GameBoy } from '../gameBoy';

/** Tells that the page goes on, until the visitor has scrolled far enough to know. */
export default function ScrollInvitation({ gameBoy }: { gameBoy: GameBoy }) {
  const isInviting = useObservable(gameBoy.isInvitingToScroll);
  const { signs } = useObservable(gameBoy.copy);

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 pb-[max(2rem,env(safe-area-inset-bottom))] duration-300 motion-safe:transition-[opacity,visibility] landscape:right-[6vw] landscape:left-auto ${isInviting ? '' : 'invisible opacity-0'}`}
    >
      <p className="text-xs">{signs.scroll}</p>
      <span
        aria-hidden="true"
        className="h-3 w-5 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)] motion-safe:animate-bounce"
      />
    </div>
  );
}
