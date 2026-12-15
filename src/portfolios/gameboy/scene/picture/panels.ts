import type { MountainCopy } from '@/portfolios/gameboy/mountain/copy';
import {
  MENU,
  type MountainScreen,
  SHOWN_PROJECTS,
  type ReadablePlace,
} from '@/portfolios/gameboy/mountain/mountainScreen';
import { actionAt } from '@/portfolios/gameboy/mountain/spokenText';
import { FADED_INK, INK, PALE_BLUE, RED, WHITE } from './colors';
import { type Box, LETTER, type Pixels, SCREEN_HEIGHT, SCREEN_WIDTH } from './pixels';
import { paintArrow } from './signs';

const READING_TOP = 54;
const MARGIN = 12;
const LINE_HEIGHT = 13;
const ROW_HEIGHT = 16;

/** What opens over the mountain: a text to read, or a list to choose from. */
export function paintPanel(pixels: Pixels, { place, view }: MountainScreen, copy: MountainCopy) {
  if (view.kind === 'menu') {
    paintList(
      pixels,
      MENU.map((choice) => copy.menu[choice]),
      MENU.indexOf(view.choice),
    );
  }
  if (view.kind === 'projects') {
    paintList(
      pixels,
      SHOWN_PROJECTS.map((project) => copy.projects[project]),
      SHOWN_PROJECTS.indexOf(view.choice),
    );
  }
  if (view.kind === 'reading' && place !== 'camp') paintReading(pixels, { place, page: view.page, copy });
}

function paintFrame({ fill }: Pixels, [x, y, width, height]: Box) {
  fill(INK, [x, y, width, height]);
  fill(PALE_BLUE, [x + 2, y + 2, width - 4, height - 4]);
  fill(WHITE, [x + 4, y + 4, width - 8, height - 8]);
}

function paintList(pixels: Pixels, labels: readonly string[], chosen: number) {
  const width = Math.max(...labels.map((label) => label.length)) * LETTER + 30;
  const left = SCREEN_WIDTH - width - 6;
  paintFrame(pixels, [left, 6, width, labels.length * ROW_HEIGHT + 12]);

  labels.forEach((label, row) => {
    const y = 12 + row * ROW_HEIGHT;
    const isChosen = row === chosen;
    if (isChosen) {
      pixels.fill(RED, [left + 5, y, width - 10, 14]);
      paintArrow(pixels, WHITE, { x: left + 15, y: y + 7, way: 'right' });
    }
    pixels.write(label, [left + 19, y + 3], { color: isChosen ? WHITE : INK });
  });
}

interface Reading {
  place: ReadablePlace;
  page: number;
  copy: MountainCopy;
}

function paintReading(pixels: Pixels, { place, page, copy }: Reading) {
  const { fill, write } = pixels;
  const { title, subtitle, pages } = copy.entries[place];
  paintFrame(pixels, [0, READING_TOP, SCREEN_WIDTH, SCREEN_HEIGHT - READING_TOP]);
  write(title, [MARGIN, 63], { color: RED });
  write(subtitle, [MARGIN, 76], { color: FADED_INK });
  fill(PALE_BLUE, [MARGIN, 88, SCREEN_WIDTH - 2 * MARGIN, 1]);
  pages[page]?.forEach((line, row) => write(line, [MARGIN, 94 + row * LINE_HEIGHT], { color: INK }));

  fill('#e8f1f7', [6, 176, SCREEN_WIDTH - 12, 18]);
  write(`${page + 1}/${pages.length}`, [MARGIN, 181], { color: FADED_INK });
  if (place !== 'tent' && place !== 'radio') paintStepsHint(pixels, copy.signs.steps);
  paintAction(pixels, actionAt(place, page, copy));
}

function paintStepsHint(pixels: Pixels, label: string) {
  paintArrow(pixels, FADED_INK, { x: 52, y: 182, way: 'up' });
  paintArrow(pixels, FADED_INK, { x: 64, y: 183, way: 'down' });
  pixels.write(label, [73, 181], { color: FADED_INK });
}

function paintAction({ rounded, write }: Pixels, label: string) {
  const right = SCREEN_WIDTH - MARGIN;
  const left = right - label.length * LETTER - 18;
  rounded(RED, [left, 178, 14, 14], 3);
  write('A', [left + 4, 181], { color: WHITE });
  write(label, [right, 181], { color: INK, align: 'right' });
}
