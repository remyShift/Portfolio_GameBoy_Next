import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { AVAILABLE_FROM, CAREER, type Period, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { periodOf, PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { PROJECT_NAMES } from './projectNames';
import { KOREAN_KINDS } from './signs';
import en from './words/en.json';
import fr from './words/fr.json';

interface Link {
  url: string;
  label: string;
}

/** Where a project can be seen. */
interface ProductLink extends Link {
  /** Beside the story of the project, which already names it. */
  shortLabel: string;
}

/** A project, as the shop sells it. */
export interface Product {
  project: ProjectId;
  name: string;
  /** What it has become in the shop. */
  kind: string;
  /** The same in Korean, whatever the language of the page. */
  koreanKind: string;
  story: string;
  /** What the project is made of, on one line. */
  stacks: string;
  /** As 2025-26. */
  years: string;
  link: ProductLink | null;
}

type CareerStep = Exclude<keyof typeof CAREER, 'kasten' | 'kicksfolio'>;

/** The latest first, as on a bank statement. Kasten and KicksFolio are printed with the projects (ADR 0013). */
export const PRINTED_STEPS = [
  'talk',
  'e-commerce',
  'spash',
  'le-wagon',
  'ada',
  'second-piscine',
  'first-piscine',
  'maximo',
] as const satisfies readonly CareerStep[];

/** A step of the career, on the ticket. */
export interface Step {
  id: CareerStep;
  title: string;
  years: string;
  text: string;
  link: Link | null;
}

/** What the till prints. */
export interface TicketWords extends Omit<Words['ticket'], 'availability'> {
  steps: Step[];
  /** From when Rémy is available, and for what. */
  availability: string;
}

/** What the screen of the till says. */
interface TillWords {
  title: string;
  /** How many steps the ticket prints, and between which years. */
  steps: string;
  printing: string;
}

export interface ShopWords {
  /** From the door of the shop to the till. */
  products: Product[];
  ticket: TicketWords;
  till: TillWords;
  controls: Words['controls'];
}

interface Words {
  availability: AvailabilityWords;
  products: Record<ProjectId, { kind: string; story: string }>;
  links: Partial<Record<ProjectId, Omit<ProductLink, 'url'>>>;
  steps: Record<CareerStep, { title: string; text: string }>;
  ticket: {
    customer: string;
    place: string;
    career: string;
    projects: string;
    total: string;
    sum: string;
    availability: string;
    thanks: string;
    volvic: string;
  };
  till: Omit<TillWords, 'title'>;
  controls: {
    /** In the street, says how to open the shop. */
    door: string;
    enter: string;
    /** Of the switch, which says itself whether it is on. */
    sound: string;
    /** Leads to the ticket. */
    career: string;
    /** What to do in front of a fridge. */
    wipe: string;
    /** Written in the fog of the first fridge, as a finger would. */
    greeting: string;
    open: string;
    close: string;
    /** At the till, invites to go on to the ticket. */
    ticket: string;
    watchTalk: string;
    write: string;
    copy: string;
    copied: string;
    copyRefused: string;
  };
}

const WORDS: Record<Locale, Words> = { en, fr };

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<CareerStep, string>> = { talk: TALK_VIDEO_URL };

/** The words of the shop joined with the facts that every portfolio shares (ADR 0003). */
export function shopWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): ShopWords {
  const words = WORDS[locale];
  const { text: start } = sayAvailability(words.availability, { locale, availableFrom });
  return {
    products: productsIn(words),
    ticket: {
      ...words.ticket,
      steps: stepsIn(words),
      availability: keepMarksWithTheirWord(words.ticket.availability.replace('{availability}', start)),
      thanks: keepMarksWithTheirWord(words.ticket.thanks),
    },
    till: { ...words.till, title: words.ticket.career, steps: countSteps(words.till.steps) },
    controls: words.controls,
  };
}

function productsIn({ products, links }: Words): Product[] {
  return PROJECTS_FROM_THE_LATEST.map((project) => {
    const { kind, story } = products[project];
    const { stacks, link: url } = PROJECTS[project];
    const labels = links[project];
    return {
      project,
      name: PROJECT_NAMES[project],
      kind,
      koreanKind: KOREAN_KINDS[project],
      story: keepMarksWithTheirWord(story),
      stacks: nameStacks(stacks),
      years: writeYears(periodOf(project)),
      link: url && labels ? { url, ...labels } : null,
    };
  });
}

function stepsIn({ steps, controls }: Words): Step[] {
  return PRINTED_STEPS.map((step) => {
    const { title, text } = steps[step];
    const url = STEP_LINKS[step];
    return {
      id: step,
      title: keepMarksWithTheirWord(title),
      years: writeYears(CAREER[step]),
      text: keepMarksWithTheirWord(text),
      link: url ? { url, label: controls.watchTalk } : null,
    };
  });
}

/** Between the first year of the career on the ticket and the last one. */
function countSteps(sentence: string): string {
  const years = PRINTED_STEPS.flatMap((step) => {
    const { from, until = from }: Period = CAREER[step];
    return [from, until];
  })
    .map(yearOf)
    .toSorted();
  return sentence
    .replace('{count}', String(PRINTED_STEPS.length))
    .replace('{from}', years.at(0) ?? '')
    .replace('{until}', years.at(-1) ?? '');
}

function yearOf(month: string): string {
  return month.split('-')[0] ?? month;
}

const CENTURY = '20';

/** The years of a period: 2024, or 2025-26. */
function writeYears({ from, until = from }: Period): string {
  const [start, end] = [yearOf(from), yearOf(until)];
  return start === end ? start : `${start}-${end.slice(CENTURY.length)}`;
}
