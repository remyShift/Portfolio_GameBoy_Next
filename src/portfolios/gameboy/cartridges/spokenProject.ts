import type { MountainCopy } from '../mountain/copy';
import type { ProjectScreen } from './cartridges';

/** What a screen reader says each time the screen of a project changes. */
export function spokenProjectOf({ project, view }: ProjectScreen, copy: MountainCopy): string {
  const shown =
    view.kind === 'title'
      ? `${copy.projects[project]}. ${copy.stacks[project]}.`
      : (copy.cartridges[project][view.page]?.join(' ') ?? '');
  return `${shown} A: ${projectActionAt({ project, view }, copy)}`;
}

/** What the A button does on the screen of a project, in a word. */
export function projectActionAt({ project, view }: ProjectScreen, { cartridges, links, signs }: MountainCopy): string {
  const linkOrClose = links[project] ?? signs.close;
  if (view.kind === 'title') return view.choice === 'read' ? signs.read : linkOrClose;
  return view.page + 1 < cartridges[project].length ? signs.next : linkOrClose;
}
