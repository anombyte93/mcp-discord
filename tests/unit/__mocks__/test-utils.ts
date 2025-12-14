import { vi } from 'vitest';
import { MockDiscordClient, createMockChannel, createMockGuild, createMockUser } from './discord';

/**
 * Test Utilities
 * Helper functions for setting up test environments
 */

/**
 * Create a fully configured test Discord client
 */
export function createTestClient() {
  return new MockDiscordClient();
}

/**
 * Create a test environment with client and common fixtures
 */
export function setupTestEnvironment() {
  const client = createTestClient();
  const mockChannel = createMockChannel();
  const mockGuild = createMockGuild();
  const mockUser = createMockUser();

  return {
    client,
    channel: mockChannel,
    guild: mockGuild,
    user: mockUser,
    reset: () => {
      vi.clearAllMocks();
    },
  };
}

/**
 * Wait for async operations in tests
 */
export async function waitFor(condition: () => boolean, timeout = 1000): Promise<void> {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeout) {
      throw new Error('Timeout waiting for condition');
    }
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}

/**
 * Mock environment variables
 */
export function mockEnv(vars: Record<string, string>) {
  const originalEnv = { ...process.env };
  Object.assign(process.env, vars);

  return {
    restore: () => {
      Object.keys(vars).forEach(key => {
        if (originalEnv[key] === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = originalEnv[key];
        }
      });
    },
  };
}
