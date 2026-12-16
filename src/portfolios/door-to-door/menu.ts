import { createObservable, type Observed } from '@/scene/observable';

/** The menu that takes the visitor to another floor or another language. Folded, it leaves the building in view. */
export interface Menu {
  isMenuOpen: Observed<boolean>;
  toggleMenu: () => void;
  foldMenu: () => void;
}

export function createMenu(): Menu {
  const isMenuOpen = createObservable(false);

  return {
    isMenuOpen,
    toggleMenu: () => isMenuOpen.set(!isMenuOpen.get()),
    foldMenu: () => isMenuOpen.set(false),
  };
}
