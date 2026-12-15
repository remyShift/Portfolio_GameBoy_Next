import type { MountainCopy } from './copy';
import { type MountainScreen, offerAt, type ReadablePlace } from './mountainScreen';
import type { Place } from './trail';

/** What a screen reader says each time the screen changes. */
export function spokenTextOf({ place, view }: MountainScreen, copy: MountainCopy): string {
  if (view.kind === 'menu') return `${copy.menu.title}: ${copy.menu[view.choice].toLowerCase()}`;
  if (view.kind === 'projects') return `${copy.projects.title}: ${copy.projects[view.choice]}`;
  if (place === 'camp') return copy.signs.camp;
  if (view.kind === 'trail') return nameOf(place, copy);
  return view.isAddressCopied ? copy.signs.copied : pageOf(place, view.page, copy);
}

/** What the A button does on a page, in a word. */
export function actionAt(place: ReadablePlace, page: number, { entries, signs }: MountainCopy): string {
  if (page + 1 < entries[place].pages.length) return signs.next;
  const offer = offerAt(place);
  if (!offer) return signs.close;
  return offer.kind === 'watch-talk' ? signs.watch : signs.write;
}

function nameOf(place: Exclude<Place, 'camp'>, { entries, years }: MountainCopy): string {
  const { title } = entries[place];
  return place === 'tent' || place === 'radio' ? title : `${years[place]}, ${title}`;
}

function pageOf(place: ReadablePlace, page: number, copy: MountainCopy): string {
  const { title, subtitle, pages } = copy.entries[place];
  const heading = page === 0 ? `${title}. ${subtitle}. ` : '';
  return `${heading}${pages[page]?.join(' ') ?? ''} A: ${actionAt(place, page, copy)}`;
}
