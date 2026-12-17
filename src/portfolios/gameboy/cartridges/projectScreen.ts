import { type Button, isDirection } from '../buttons';

/** Like a game, a project starts on its title: from there one reads it, or opens its link. */
export type ProjectView = { kind: 'title'; choice: 'read' | 'link' } | { kind: 'reading'; page: number };
export type ProjectRequest = 'open-link' | 'eject';

export interface Outcome {
  view: ProjectView;
  request?: ProjectRequest;
}

export interface ProjectContent {
  pageCount: number;
  hasLink: boolean;
}

export const TITLE_SCREEN: ProjectView = { kind: 'title', choice: 'read' };

/** What a button does, depending on what the project shows. */
export function outcomeOf(view: ProjectView, button: Button, content: ProjectContent): Outcome {
  if (button === 'b') return { view, request: 'eject' };
  if (view.kind === 'title') return onTheTitle(view, button, content);
  return whileReading(view.page, button, content);
}

/** The same page, or the last one in a language that takes fewer of them. */
export function withinPages(view: ProjectView, { pageCount }: Pick<ProjectContent, 'pageCount'>): ProjectView {
  return view.kind === 'reading' && view.page >= pageCount ? { kind: 'reading', page: pageCount - 1 } : view;
}

function onTheTitle(view: ProjectView & { kind: 'title' }, button: Button, { hasLink }: ProjectContent): Outcome {
  const isOnTheLink = view.choice === 'link';
  if (isDirection(button) && hasLink) return { view: { kind: 'title', choice: isOnTheLink ? 'read' : 'link' } };
  if (button !== 'a') return { view };
  return isOnTheLink ? { view, request: 'open-link' } : { view: { kind: 'reading', page: 0 } };
}

function whileReading(page: number, button: Button, content: ProjectContent): Outcome {
  const view: ProjectView = { kind: 'reading', page };
  if (button === 'left' || button === 'up') {
    return { view: page === 0 ? TITLE_SCREEN : { kind: 'reading', page: page - 1 } };
  }
  if (button !== 'a' && !isDirection(button)) return { view };
  if (page + 1 < content.pageCount) return { view: { kind: 'reading', page: page + 1 } };
  if (button !== 'a') return { view };
  return { view, request: content.hasLink ? 'open-link' : 'eject' };
}
