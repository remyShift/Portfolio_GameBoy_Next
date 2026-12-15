export interface Listeners<Message> {
  tell: (message: Message) => void;
  /** Returns what stops listening. */
  listen: (listener: (message: Message) => void) => () => void;
}

/** Those who want to know each time something happens. */
export function createListeners<Message>(): Listeners<Message> {
  const listeners = new Set<(message: Message) => void>();

  return {
    tell: (message) => {
      for (const listener of listeners) listener(message);
    },
    listen: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
