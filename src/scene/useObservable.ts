'use client';

import { useSyncExternalStore } from 'react';
import type { Observed } from './observable';

/** The value now, and the component drawn again each time it changes. */
export function useObservable<Value>({ get, subscribe }: Observed<Value>): Value {
  return useSyncExternalStore(subscribe, get, get);
}
