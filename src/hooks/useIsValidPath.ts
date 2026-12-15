'use client';

import { usePathname } from '@/i18n/navigation';
import { isKnownPage } from '@/lib/navigation';

export function useIsValidPath(): boolean {
  return isKnownPage(usePathname());
}
