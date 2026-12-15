import { VALID_PATHS } from '@/constants/validPaths';

const SCROLLABLE_SECTIONS = ['/projects', '/about'] as const;
const UNKNOWN_PAGE_LABEL = '404';

export interface Crumb {
  label: string;
  href: string;
}

export function isKnownPage(pathname: string): boolean {
  return (VALID_PATHS as readonly string[]).includes(pathname);
}

export function isScrollableSection(pathname: string): boolean {
  return SCROLLABLE_SECTIONS.some((section) => pathname.includes(section));
}

/** The pages from the home page to this one, the visitor's own last. */
export function breadcrumbOf(pathname: string, homeLabel: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean);
  const pages = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join('/')}`;
    return { label: isKnownPage(href) ? segment.toUpperCase() : UNKNOWN_PAGE_LABEL, href };
  });
  return [{ label: homeLabel, href: '/' }, ...pages];
}
