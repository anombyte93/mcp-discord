import { afterEach, beforeAll, afterAll, vi } from 'vitest';

/**
 * Global test setup
 * Runs before any tests
 */

// Reset all mocks after each test
afterEach(() => {
  vi.clearAllMocks();
});

// Suppress console errors during tests (optional)
const originalError = console.error;
beforeAll(() => {
  console.error = vi.fn((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Not implemented')
    ) {
      return;
    }
    originalError.call(console, ...args);
  });
});

afterAll(() => {
  console.error = originalError;
});
