import '@testing-library/jest-dom/vitest';

// Why: jsdom lays nothing out, so it has nothing to watch the size of, and does not even know how.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
