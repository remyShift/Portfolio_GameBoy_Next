import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import {
  AVAILABLE_FROM,
  CAREER,
  EMAIL_ADDRESS,
  type Period,
  type ProjectId,
  PROJECTS,
  TALK_VIDEO_URL,
} from '@/content/facts';
import { writePeriods } from '@/content/periods';
import { periodOf } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { MEASURED_STEPS, type MeasuredStep } from './gaugeCursor';
import { PILE } from './pile';
import en from './words/en.json';
import fr from './words/fr.json';

interface Link {
  url: string;
  label: string;
}

/** What the label of a box says, and what is told when it opens. */
export interface Box {
  project: ProjectId;
  name: string;
  line: string;
  story: string;
  /** What the project is made of, on one line. */
  colourway: string;
  /** Its years, as 23-24. */
  size: string;
  link: Link | null;
}

/** A step of the career, on the gauge at the foot of the pile. */
export interface Step {
  id: MeasuredStep;
  title: string;
  dates: string;
  text: string;
  link: Link | null;
}

/** The place of the visitor, beside the gauge. */
export interface EmptyBox {
  /** What its logo says. */
  title: string;
  name: string;
  line: string;
  /** What it will be made of: the visitor decides. */
  colourway: string;
  /** From when Rémy is available, and where to write. */
  text: string;
  /** The same, without the address: what comes before it, and after. */
  textAroundTheAddress: [string, string];
  /** The year when Rémy is available. */
  size: string;
  /** Who sleeps in it. */
  volvic: string;
  /** The day when Rémy is available, as 2027-01-01. */
  availableFrom: string;
}

export interface PileWords {
  /** From the top of the pile. */
  boxes: Box[];
  /** From the first one. */
  steps: Step[];
  emptyBox: EmptyBox;
  /** The names of what a label says. */
  label: Words['label'];
  controls: Words['controls'];
}

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<MeasuredStep, string>> = { talk: TALK_VIDEO_URL };

interface Words {
  availability: AvailabilityWords;
  boxes: Record<ProjectId, { name: string; line: string; story: string }>;
  links: Partial<Record<ProjectId, string>>;
  steps: Record<MeasuredStep, { title: string; text: string }>;
  emptyBox: { name: string; line: string; colourway: string; title: string; text: string; volvic: string };
  label: { colourway: string; size: string };
  controls: {
    /** Of the button that opens the box in view. */
    open: string;
    /** Of the button that puts it back. */
    close: string;
    /** What a finger does at the gauge. */
    measure: string;
    previousStep: string;
    nextStep: string;
    watchTalk: string;
    write: string;
    copy: string;
    copied: string;
    copyRefused: string;
    /** Until the visitor scrolls, at the top. */
    scroll: string;
    /** The name of the little pile that leads to each stop, and of its stops that are not a box. */
    stops: string;
    top: string;
    career: string;
  };
}

const WORDS: Record<Locale, Words> = { en, fr };

/** The words of the pile joined with the facts that every portfolio shares (ADR 0003). */
export function pileWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): PileWords {
  const words = WORDS[locale];
  return {
    boxes: boxesIn(words),
    steps: stepsIn(words, locale),
    emptyBox: emptyBoxIn(words, { locale, availableFrom }),
    label: words.label,
    controls: words.controls,
  };
}

function boxesIn({ boxes, links }: Words): Box[] {
  return PILE.map((project) => {
    const { name, line, story } = boxes[project];
    const { stacks, link: url } = PROJECTS[project];
    const label = links[project];
    return {
      project,
      name,
      line: keepMarksWithTheirWord(line),
      story: keepMarksWithTheirWord(story),
      colourway: nameStacks(stacks),
      size: sizeOf(periodOf(project)),
      link: url && label ? { url, label } : null,
    };
  });
}

function stepsIn({ steps, controls }: Words, locale: Locale): Step[] {
  return MEASURED_STEPS.map((step) => {
    const { title, text } = steps[step];
    const url = STEP_LINKS[step];
    return {
      id: step,
      title: keepMarksWithTheirWord(title),
      dates: writePeriods(locale, [CAREER[step]]),
      text: keepMarksWithTheirWord(text),
      link: url ? { url, label: controls.watchTalk } : null,
    };
  });
}

function emptyBoxIn(
  { availability, emptyBox }: Words,
  { locale, availableFrom }: { locale: Locale; availableFrom: string },
): EmptyBox {
  const { text: start } = sayAvailability(availability, { locale, availableFrom });
  const [before = '', after = ''] = keepMarksWithTheirWord(emptyBox.text.replace('{availability}', start)).split(
    '{address}',
  );
  return {
    title: emptyBox.title,
    name: keepMarksWithTheirWord(emptyBox.name),
    line: keepMarksWithTheirWord(emptyBox.line),
    colourway: keepMarksWithTheirWord(emptyBox.colourway),
    text: `${before}${EMAIL_ADDRESS}${after}`,
    textAroundTheAddress: [before, after],
    size: writeShortYear(availableFrom),
    volvic: keepMarksWithTheirWord(emptyBox.volvic),
    availableFrom,
  };
}

const SHORT_YEAR = new Intl.DateTimeFormat('en', { year: '2-digit', timeZone: 'UTC' });

/** The years of a period, as a size is written on a box: 25, or 23-24. */
function sizeOf({ from, until = from }: Period): string {
  return [...new Set([from, until].map(writeShortYear))].join('-');
}

/** A month or a day, as 2025-09 or 2027-01-01. */
function writeShortYear(date: string): string {
  return SHORT_YEAR.format(new Date(date));
}
