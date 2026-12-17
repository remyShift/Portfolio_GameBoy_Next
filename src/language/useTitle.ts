'use client';

import { useEffect } from 'react';
import { keepTitle } from './keepTitle';

/** The tab takes the title of what the visitor looks at, in their language. Nothing when it is not for this part to say. */
export function useTitle(title: string | null) {
  useEffect(() => (title === null ? undefined : keepTitle(title)), [title]);
}
