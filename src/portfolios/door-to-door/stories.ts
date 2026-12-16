import { AVAILABLE_FROM, CAREER, type Period, type ProjectId, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { type Floor, recordOfFloors } from './looks';
import { writePeriods } from './periods';
import en from './words/en.json';
import fr from './words/fr.json';

/** What a door has to tell, in the language of the visitor. */
export interface Story {
  dates: string;
  /** A few words under the door, while the room stays in view. */
  hook: string;
  /** None behind the last door: its hook and the address are all there is to say. */
  paragraphs: string[];
  /** What the project of that floor is made of, on one line. */
  stack: string | null;
  link: { url: string; label: string } | null;
  /** Its address on the site, and what can be seen on it. */
  picture: { address: string; description: string } | null;
  /** Shown instead of the picture. */
  video: { address: string; poster: string; description: string } | null;
}

export type Stories = Record<Floor, Story>;

interface FloorFacts {
  /** None behind the last door, where nothing has happened yet. */
  periods: Period[];
  project?: ProjectId;
  /** Where its link goes, when that is not to its project. */
  url?: string;
}

const FACTS: Record<Floor, FloorFacts> = {
  maximo: { periods: [CAREER.maximo] },
  'school-42': { periods: [CAREER['first-piscine'], CAREER['second-piscine']] },
  ada: { periods: [CAREER.ada], project: 'enigma' },
  'le-wagon': { periods: [CAREER['le-wagon']], project: 'drumn-learn' },
  spash: { periods: [CAREER.spash] },
  kicksfolio: { periods: [CAREER.kicksfolio], project: 'kicksfolio' },
  'olis-lab': { periods: [CAREER['e-commerce']], project: 'e-commerce' },
  'lyon-craft': { periods: [CAREER.talk], url: TALK_VIDEO_URL },
  kasten: { periods: [CAREER.kasten], project: 'kasten' },
  'your-place': { periods: [] },
};

interface Words {
  availability: AvailabilityWords;
  floors: Record<Floor, { hook: string; story: string[] }>;
  links: Partial<Record<Floor, string>>;
  pictures: Partial<Record<Floor, string>>;
  videos: Partial<Record<Floor, string>>;
}

const NO_PROJECT: Partial<(typeof PROJECTS)[ProjectId]> = {};
const WORDS: Record<Locale, Words> = { en, fr };

export function storiesIn(locale: Locale, availableFrom = AVAILABLE_FROM): Stories {
  const { availability, floors, links, pictures, videos } = WORDS[locale];
  const { when, text: start } = sayAvailability(availability, { locale, availableFrom });
  const say = (text: string) => keepMarksWithTheirWord(text.replace('{availability}', start));

  return recordOfFloors((floor) => {
    const { periods, project, url } = FACTS[floor];
    const { stacks, link = url, image, video } = project ? PROJECTS[project] : NO_PROJECT;
    const [label, pictured, filmed] = [links[floor], pictures[floor], videos[floor]];
    return {
      dates: floor === 'your-place' ? when : writePeriods(locale, periods),
      hook: say(floors[floor].hook),
      paragraphs: floors[floor].story.map(say),
      stack: stacks ? nameStacks(stacks) : null,
      link: link && label ? { url: link, label } : null,
      picture: image && pictured ? { address: image, description: say(pictured) } : null,
      video: video && filmed ? { address: video.file, poster: video.poster, description: say(filmed) } : null,
    };
  });
}

const UNBREAKABLE_SPACE = ' ';

/** French sets a space before some marks and after an opening quote: no line ends there. */
function keepMarksWithTheirWord(text: string): string {
  return text.replaceAll(/ (?=[:;?!»])/g, UNBREAKABLE_SPACE).replaceAll('« ', `«${UNBREAKABLE_SPACE}`);
}
