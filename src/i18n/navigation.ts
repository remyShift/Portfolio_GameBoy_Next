import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// Why nothing else: the language changes in place, without the links of next-intl (ADR 0010).
export const { getPathname } = createNavigation(routing);
