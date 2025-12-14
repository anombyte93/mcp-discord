import { vi } from 'vitest';

/**
 * Mock Discord.js Client
 * Provides a minimal implementation for testing Discord API interactions
 */
export class MockDiscordClient {
  private _isReady = true;
  public channels = {
    fetch: vi.fn().mockResolvedValue(createMockChannel()),
  };
  public guilds = {
    fetch: vi.fn().mockResolvedValue(createMockGuild()),
  };
  public users = {
    fetch: vi.fn().mockResolvedValue(createMockUser()),
  };
  public emit = vi.fn();
  public on = vi.fn().mockReturnThis();
  public once = vi.fn().mockReturnThis();
  public login = vi.fn().mockResolvedValue(undefined);
  public destroy = vi.fn().mockResolvedValue(undefined);

  isReady(): boolean {
    return this._isReady;
  }

  setReady(ready: boolean): void {
    this._isReady = ready;
  }

  getStatus(): number {
    return this._isReady ? 0 : 6;
  }
}

/**
 * Create a mock Discord Channel
 */
export function createMockChannel(overrides = {}) {
  const mockMessage = {
    id: '111222333',
    content: 'Test message',
    author: { id: '555666777', username: 'test-user' },
    createdTimestamp: Date.now(),
  };

  return {
    id: '123456789',
    name: 'test-channel',
    type: 0, // GuildText
    isTextBased: vi.fn(() => true),
    guild: null, // Prevent circular reference
    send: vi.fn().mockResolvedValue(mockMessage),
    fetch: vi.fn().mockResolvedValue(null),
    edit: vi.fn().mockResolvedValue(null),
    delete: vi.fn().mockResolvedValue(undefined),
    messages: {
      fetch: vi.fn().mockResolvedValue(mockMessage),
      cache: new Map(),
    },
    permissionsFor: vi.fn().mockReturnValue({
      has: vi.fn().mockReturnValue(true),
    }),
    ...overrides,
  };
}

/**
 * Create a mock Discord Guild
 */
export function createMockGuild(overrides = {}) {
  return {
    id: '987654321',
    name: 'Test Server',
    owner: createMockUser(),
    members: {
      fetch: vi.fn().mockResolvedValue({
        id: '555666777',
        user: createMockUser(),
        nickname: null,
        roles: {
          cache: new Map(),
          add: vi.fn().mockResolvedValue({}),
          remove: vi.fn().mockResolvedValue({}),
        },
        kick: vi.fn().mockResolvedValue(undefined),
        ban: vi.fn().mockResolvedValue(undefined),
      }),
      cache: new Map(),
    },
    channels: {
      fetch: vi.fn().mockResolvedValue(createMockChannel()),
      cache: new Map(),
    },
    roles: {
      cache: new Map(),
    },
    fetch: vi.fn().mockResolvedValue({}),
    leave: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

/**
 * Create a mock Discord User
 */
export function createMockUser(overrides = {}) {
  return {
    id: '555666777',
    username: 'test-user',
    discriminator: '0001',
    tag: 'test-user#0001',
    bot: false,
    system: false,
    avatar: 'avatar-hash',
    send: vi.fn().mockResolvedValue(null), // Prevent circular reference
    fetch: vi.fn().mockResolvedValue(null),
    ...overrides,
  };
}

/**
 * Create a mock Discord Message
 */
export function createMockMessage(overrides = {}) {
  return {
    id: '111222333',
    content: 'Test message',
    author: { id: '555666777', username: 'test-user' }, // Minimal user without circular refs
    channel: null, // Prevent circular reference
    guild: null, // Prevent circular reference
    createdTimestamp: Date.now(),
    editable: true,
    deletable: true,
    edit: vi.fn().mockResolvedValue(null),
    delete: vi.fn().mockResolvedValue(undefined),
    reply: vi.fn().mockResolvedValue(null), // Prevent circular reference
    react: vi.fn().mockResolvedValue(undefined),
    reactions: {
      removeAll: vi.fn().mockResolvedValue(undefined),
      cache: new Map(),
    },
    embeds: [],
    ...overrides,
  };
}

/**
 * Create a mock Discord Member
 */
export function createMockMember(overrides = {}) {
  return {
    id: '555666777',
    user: createMockUser(),
    guild: null, // Prevent circular reference with createMockGuild
    nickname: null,
    roles: {
      cache: new Map(),
      add: vi.fn().mockResolvedValue(this),
      remove: vi.fn().mockResolvedValue(this),
    },
    kick: vi.fn().mockResolvedValue(undefined),
    ban: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

/**
 * Create a mock Discord Webhook
 */
export function createMockWebhook(overrides = {}) {
  return {
    id: '999888777',
    token: 'webhook-token-xyz',
    name: 'Test Webhook',
    owner: createMockUser(),
    send: vi.fn().mockResolvedValue(createMockMessage()),
    edit: vi.fn().mockResolvedValue(this),
    delete: vi.fn().mockResolvedValue(undefined),
    fetch: vi.fn().mockResolvedValue(this),
    ...overrides,
  };
}

/**
 * Create a mock Discord Role
 */
export function createMockRole(overrides = {}) {
  return {
    id: '444555666',
    name: 'Test Role',
    color: 0,
    position: 0,
    permissions: {
      has: vi.fn().mockReturnValue(true),
    },
    edit: vi.fn().mockResolvedValue(this),
    delete: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}
