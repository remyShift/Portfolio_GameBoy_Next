import { useId } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { FloorsCopy, StageLabels } from '../floorCopy';
import { FLOORS } from '../looks';
import type { Tour } from '../tour';
import MenuSheet from './MenuSheet';
import { useFolding } from './useFolding';

interface BuildingMenuProps {
  tour: Tour;
  floors: FloorsCopy;
  labels: Pick<StageLabels, 'menu' | 'otherLanguage' | 'wheel'>;
}

/** Its button tells the floor, and unfolds a sheet of paper with the names of the others, the other language and the wheel. */
export default function BuildingMenu({ tour, floors, labels }: BuildingMenuProps) {
  const isOpen = useObservable(tour.isMenuOpen);
  const current = useObservable(tour.floor);
  const { menuRef, buttonRef, onBlur } = useFolding(tour, { isOpen });
  const sheetId = useId();

  return (
    <>
      {isOpen && <div data-testid="around-the-menu" className="absolute inset-0 z-10" onClick={tour.foldMenu} />}
      <div ref={menuRef} className="wide:hidden absolute top-3 right-3 z-10 [--unfolding:400ms]" onBlur={onBlur}>
        <button
          ref={buttonRef}
          type="button"
          aria-label={`${labels.menu}, ${floors[current].fullName}`}
          aria-expanded={isOpen}
          aria-controls={sheetId}
          className="border-ink focus-visible:outline-ink relative z-10 flex h-12 cursor-pointer touch-manipulation items-center border-4 bg-white select-none focus-visible:outline-4 focus-visible:outline-offset-4"
          onClick={tour.toggleMenu}
        >
          <span className="bg-ink w-9 content-center self-stretch text-2xl text-white">{FLOORS.indexOf(current)}</span>
          <Burger isOpen={isOpen} />
        </button>
        <nav
          id={sheetId}
          aria-label={labels.menu}
          style={{ visibility: isOpen ? 'visible' : 'hidden' }}
          className="absolute top-full right-0 -mt-1 max-h-[calc(100dvh-3.75rem)] overflow-y-auto overscroll-contain motion-safe:transition-[visibility] motion-safe:duration-(--unfolding)"
        >
          <MenuSheet tour={tour} floors={floors} labels={labels} isOpen={isOpen} />
        </nav>
      </div>
    </>
  );
}

const BAR = 'bg-ink absolute inset-x-0 h-1 motion-safe:transition-transform motion-safe:duration-(--unfolding)';

/** Three strips of paper, and a cross to fold the menu again. */
function Burger({ isOpen }: { isOpen: boolean }) {
  return (
    <span className="relative mx-2 h-5 w-6">
      <span className={`${BAR} top-0 ${isOpen ? 'translate-y-2 rotate-45' : '-rotate-2'}`} />
      <span className={`${BAR} top-2 ${isOpen ? 'scale-x-0' : 'rotate-1'}`} />
      <span className={`${BAR} top-4 ${isOpen ? '-translate-y-2 -rotate-45' : '-rotate-1'}`} />
    </span>
  );
}
