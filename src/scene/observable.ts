/** A value that several parts of a scene follow, whether they are drawn by React or not. */
export interface Observed<Value> {
  get: () => Value;
  /** Returns what stops listening. */
  subscribe: (listener: () => void) => () => void;
}

export interface Observable<Value> extends Observed<Value> {
  set: (value: Value) => void;
}

export function createObservable<Value>(initial: Value): Observable<Value> {
  let current = initial;
  const listeners = new Set<() => void>();

  return {
    get: () => current,
    set: (value) => {
      if (Object.is(value, current)) return;
      current = value;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
