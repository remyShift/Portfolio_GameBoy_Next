import type { ProjectScreen } from '@/portfolios/gameboy/cartridges/cartridges';
import { projectActionAt } from '@/portfolios/gameboy/cartridges/spokenProject';
import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import { FADED_INK, INK, PALE_BLUE, RED, WHITE } from './colors';
import { MARGIN, paintButtonHint, paintPage, READING_TOP } from './panels';
import { LETTER, type Pixels, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';
import { paintArrow } from './signs';

const TITLE_TOP = 146;
const CHOICES_TOP = 178;

/** The project of the cartridge in the slot, under its picture: its title like a game, or a page of its text. */
export function paintProject(pixels: Pixels, { project, view }: ProjectScreen, copy: MountainCopy) {
  if (view.kind === 'title') return paintTitle(pixels, { project, view }, copy);

  const pages = copy.cartridges[project];
  paintPage(pixels, {
    title: copy.projects[project],
    subtitle: copy.stacks[project],
    lines: pages[view.page] ?? [],
    position: `${view.page + 1}/${pages.length}`,
    action: projectActionAt({ project, view }, copy),
  });
  paintArrow(pixels, FADED_INK, { x: 50, y: 185, way: 'left' });
  paintArrow(pixels, FADED_INK, { x: 68, y: 185, way: 'right' });
}

/** How much of the picture shows above. */
export function pictureHeightFor({ kind }: ProjectScreen['view']): number {
  return kind === 'title' ? TITLE_TOP : READING_TOP;
}

function paintTitle(pixels: Pixels, { project, view }: ProjectScreen, copy: MountainCopy) {
  const { fill, write } = pixels;
  fill(INK, [0, TITLE_TOP, SCREEN_WIDTH, 2]);
  fill(WHITE, [0, TITLE_TOP + 2, SCREEN_WIDTH, SCREEN_HEIGHT - TITLE_TOP - 2]);
  write(copy.projects[project], [MARGIN, 153], { color: RED });
  write(copy.stacks[project], [MARGIN, 165], { color: FADED_INK });

  const { signs, links } = copy;
  const isOnTheLink = view.kind === 'title' && view.choice === 'link';
  const right = paintChoice(pixels, signs.read, { left: MARGIN, isChosen: !isOnTheLink });
  const link = links[project];
  if (link) paintChoice(pixels, link, { left: right + 6, isChosen: isOnTheLink });
  paintButtonHint(pixels, { button: 'B', label: signs.close, top: CHOICES_TOP + 1, color: FADED_INK });
}

interface Choice {
  left: number;
  isChosen: boolean;
}

/** Returns where it ends. */
function paintChoice(pixels: Pixels, label: string, { left, isChosen }: Choice): number {
  const width = label.length * LETTER + 22;
  pixels.rounded(isChosen ? RED : PALE_BLUE, [left, CHOICES_TOP, width, 16], 2);
  if (isChosen) paintArrow(pixels, WHITE, { x: left + 12, y: CHOICES_TOP + 8, way: 'right' });
  pixels.write(label, [left + 16, CHOICES_TOP + 4], { color: isChosen ? WHITE : INK });
  return left + width;
}
