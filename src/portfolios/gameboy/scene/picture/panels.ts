import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import {
  MENU,
  type MountainScreen,
  SHOWN_PROJECTS,
  type ReadablePlace,
} from '@/portfolios/gameboy/mountain/mountainScreen';
import type { Page } from '@/portfolios/gameboy/mountain/pages';
import { actionAt, menuLabelOf } from '@/portfolios/gameboy/mountain/spokenText';
import { WHEEL_ICON, WHEEL_ICON_WIDTH } from '@/portfolios/gameboy/wheelIcon';
import { FADED_INK, INK, PALE_BLUE, RED, WHITE } from './colors';
import { type Box, LETTER, type Pixels, type Point, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';
import { paintArrow } from './signs';

export const READING_TOP = 54;
export const MARGIN = 12;
const LINE_HEIGHT = 13;
const ROW_HEIGHT = 16;

/** What opens over the mountain: a text to read, or a list to choose from. */
export function paintPanel(pixels: Pixels, { place, view }: MountainScreen, copy: MountainCopy) {
  if (view.kind === 'menu') {
    paintList(
      pixels,
      MENU.map((choice) => ({ label: menuLabelOf(choice, view, copy), hasWheel: choice === 'wheel' })),
      MENU.indexOf(view.choice),
    );
  }
  if (view.kind === 'projects') {
    paintList(
      pixels,
      SHOWN_PROJECTS.map((project) => ({ label: copy.projects[project] })),
      SHOWN_PROJECTS.indexOf(view.choice),
    );
  }
  if (view.kind === 'reading' && place !== 'camp') paintReading(pixels, { ...view, place, copy });
}

function paintFrame({ fill }: Pixels, [x, y, width, height]: Box) {
  fill(INK, [x, y, width, height]);
  fill(PALE_BLUE, [x + 2, y + 2, width - 4, height - 4]);
  fill(WHITE, [x + 4, y + 4, width - 8, height - 8]);
}

interface Row {
  label: string;
  /** Its icon comes after the label. */
  hasWheel?: boolean;
}

function widthOf({ label, hasWheel }: Row): number {
  return label.length * LETTER + (hasWheel ? WHEEL_ICON_WIDTH + 5 : 0);
}

function paintList(pixels: Pixels, rows: readonly Row[], chosen: number) {
  const width = Math.max(...rows.map(widthOf)) + 30;
  const left = SCREEN_WIDTH - width - 6;
  paintFrame(pixels, [left, 6, width, rows.length * ROW_HEIGHT + 12]);

  rows.forEach(({ label, hasWheel }, index) => {
    const y = 12 + index * ROW_HEIGHT;
    const isChosen = index === chosen;
    if (isChosen) {
      pixels.fill(RED, [left + 5, y, width - 10, 14]);
      paintArrow(pixels, WHITE, { x: left + 15, y: y + 7, way: 'right' });
    }
    pixels.write(label, [left + 19, y + 3], { color: isChosen ? WHITE : INK });
    if (hasWheel) paintWheel(pixels, [left + width - 10 - WHEEL_ICON_WIDTH, y], { isChosen });
  });
}

function paintWheel({ fill }: Pixels, [left, top]: Point, { isChosen }: { isChosen: boolean }) {
  for (const { x, y, isBright } of WHEEL_ICON) {
    const color = isBright ? RED : INK;
    fill(isChosen ? WHITE : color, [left + x, top + y, 1, 1]);
  }
}

interface Reading {
  place: ReadablePlace;
  page: number;
  isAddressCopied?: boolean;
  copy: MountainCopy;
}

function paintReading(pixels: Pixels, { place, page, isAddressCopied, copy }: Reading) {
  const { title, subtitle, pages } = copy.entries[place];
  paintPage(pixels, {
    title,
    subtitle,
    lines: pages[page] ?? [],
    note: isAddressCopied ? copy.signs.copied : `${page + 1}/${pages.length}`,
    action: actionAt(place, page, copy),
  });
  if (place !== 'tent' && place !== 'radio') paintStepsHint(pixels, copy.signs.steps);
}

interface PrintedPage {
  title: string;
  subtitle: string;
  lines: Page;
  /** Which page it is, out of how many, or what just happened. */
  note: string;
  /** What A does there. */
  action: string;
}

/** A page of text, under what is left of the picture. */
export function paintPage(pixels: Pixels, { title, subtitle, lines, note, action }: PrintedPage) {
  const { fill, write } = pixels;
  paintFrame(pixels, [0, READING_TOP, SCREEN_WIDTH, SCREEN_HEIGHT - READING_TOP]);
  write(title, [MARGIN, 63], { color: RED });
  write(subtitle, [MARGIN, 76], { color: FADED_INK });
  fill(PALE_BLUE, [MARGIN, 88, SCREEN_WIDTH - 2 * MARGIN, 1]);
  lines.forEach((line, row) => write(line, [MARGIN, 94 + row * LINE_HEIGHT], { color: INK }));

  fill('#e8f1f7', [6, 176, SCREEN_WIDTH - 12, 18]);
  write(note, [MARGIN, 181], { color: FADED_INK });
  paintButtonHint(pixels, { button: 'A', label: action, top: 178, color: RED });
}

function paintStepsHint(pixels: Pixels, label: string) {
  paintArrow(pixels, FADED_INK, { x: 52, y: 182, way: 'up' });
  paintArrow(pixels, FADED_INK, { x: 64, y: 183, way: 'down' });
  pixels.write(label, [73, 181], { color: FADED_INK });
}

interface ButtonHint {
  button: 'A' | 'B';
  label: string;
  top: number;
  color: string;
}

/** A button of the console and what it does, in the right corner. */
export function paintButtonHint({ rounded, write }: Pixels, { button, label, top, color }: ButtonHint) {
  const right = SCREEN_WIDTH - MARGIN;
  const left = right - label.length * LETTER - 18;
  rounded(color, [left, top, 14, 14], 3);
  write(button, [left + 4, top + 3], { color: WHITE });
  write(label, [right, top + 3], { color: INK, align: 'right' });
}
