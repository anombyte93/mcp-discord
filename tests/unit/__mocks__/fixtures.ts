/**
 * Test Fixtures
 * Common test data and constants used across unit tests
 */

export const TEST_IDS = {
  USER_ID: '123456789',
  GUILD_ID: '987654321',
  CHANNEL_ID: '111222333',
  MESSAGE_ID: '444555666',
  WEBHOOK_ID: '777888999',
  ROLE_ID: '000111222',
} as const;

export const TEST_DATA = {
  USER: {
    id: TEST_IDS.USER_ID,
    username: 'testuser',
    discriminator: '0001',
    tag: 'testuser#0001',
    bot: false,
    avatar: 'test-avatar-hash',
  },
  GUILD: {
    id: TEST_IDS.GUILD_ID,
    name: 'Test Server',
    icon: 'guild-icon-hash',
    ownerId: TEST_IDS.USER_ID,
  },
  CHANNEL: {
    id: TEST_IDS.CHANNEL_ID,
    name: 'general',
    type: 0, // GuildText
    topic: 'General discussion channel',
    nsfw: false,
  },
  MESSAGE: {
    id: TEST_IDS.MESSAGE_ID,
    content: 'This is a test message',
    author: 'testuser',
    createdTimestamp: Date.now(),
  },
  WEBHOOK: {
    id: TEST_IDS.WEBHOOK_ID,
    token: 'test-webhook-token',
    name: 'Test Webhook',
  },
  ROLE: {
    id: TEST_IDS.ROLE_ID,
    name: 'Test Role',
    color: 16711680, // Red
  },
} as const;

/**
 * Common tool input fixtures
 */
export const TOOL_INPUTS = {
  SEND_MESSAGE: {
    channel_id: TEST_IDS.CHANNEL_ID,
    message: 'Test message content',
  },
  CREATE_WEBHOOK: {
    channel_id: TEST_IDS.CHANNEL_ID,
    name: 'Test Webhook',
  },
  REACT_MESSAGE: {
    message_id: TEST_IDS.MESSAGE_ID,
    emoji: '👍',
  },
  LIST_MESSAGES: {
    channel_id: TEST_IDS.CHANNEL_ID,
    limit: 10,
  },
} as const;

/**
 * Error fixtures for testing error handling
 */
export const ERROR_FIXTURES = {
  CHANNEL_NOT_FOUND: new Error('Channel not found'),
  MESSAGE_NOT_FOUND: new Error('Message not found'),
  PERMISSION_DENIED: new Error('Missing permissions'),
  RATE_LIMITED: new Error('Rate limited'),
  INVALID_TOKEN: new Error('Invalid token'),
} as const;

/**
 * Response fixtures
 */
export const RESPONSE_FIXTURES = {
  SUCCESS: {
    success: true,
    message: 'Operation completed successfully',
  },
  CREATED: {
    success: true,
    id: TEST_IDS.MESSAGE_ID,
    created: true,
  },
  NOT_FOUND: {
    success: false,
    error: 'Resource not found',
  },
} as const;
