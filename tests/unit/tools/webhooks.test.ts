import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Client, Webhook, TextChannel } from 'discord.js';
import {
  createWebhookHandler,
  sendWebhookMessageHandler,
  deleteWebhookHandler
} from '../../../src/tools/webhooks.js';
import { ToolContext } from '../../../src/tools/types.js';

// Mock Discord.js
vi.mock('discord.js', () => ({
  Client: vi.fn(),
  Webhook: vi.fn(),
  TextChannel: vi.fn()
}));

describe('Webhook Handlers', () => {
  let mockClient: any;
  let mockContext: ToolContext;
  let mockChannel: any;
  let mockWebhook: any;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Setup mock client
    mockClient = {
      isReady: vi.fn().mockReturnValue(true),
      channels: {
        fetch: vi.fn()
      },
      fetchWebhook: vi.fn()
    };

    mockContext = {
      client: mockClient
    };

    // Setup mock channel
    mockChannel = {
      id: 'test-channel-123',
      isTextBased: vi.fn().mockReturnValue(true),
      createWebhook: vi.fn()
    };

    // Setup mock webhook
    mockWebhook = {
      id: 'test-webhook-456',
      token: 'test-token-xyz',
      send: vi.fn(),
      delete: vi.fn(),
      edit: vi.fn()
    };
  });

  describe('createWebhookHandler', () => {
    it('Should successfully create webhook in valid channel', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(mockChannel);
      mockChannel.createWebhook.mockResolvedValue(mockWebhook);

      const args = {
        channelId: 'test-channel-123',
        name: 'Test Webhook',
        avatar: undefined,
        reason: 'Testing webhook creation'
      };

      // Act
      const result = await createWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Successfully created webhook');
      expect(result.content[0].text).toContain('test-webhook-456');
      expect(result.content[0].text).toContain('test-token-xyz');

      // Verify API calls
      expect(mockClient.channels.fetch).toHaveBeenCalledWith('test-channel-123');
      expect(mockChannel.createWebhook).toHaveBeenCalledWith({
        name: 'Test Webhook',
        avatar: undefined,
        reason: 'Testing webhook creation'
      });
    });

    it('Should return error if client is not ready', async () => {
      // Arrange
      mockClient.isReady.mockReturnValue(false);

      const args = {
        channelId: 'test-channel-123',
        name: 'Test Webhook'
      };

      // Act
      const result = await createWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
    });

    it('Should return error if channel does not exist', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(null);

      const args = {
        channelId: 'invalid-channel',
        name: 'Test Webhook'
      };

      // Act
      const result = await createWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find text channel');
      expect(result.content[0].text).toContain('invalid-channel');
    });

    it('Should return error if channel is not text-based', async () => {
      // Arrange
      const nonTextChannel = {
        id: 'voice-channel',
        isTextBased: vi.fn().mockReturnValue(false)
      };
      mockClient.channels.fetch.mockResolvedValue(nonTextChannel);

      const args = {
        channelId: 'voice-channel',
        name: 'Test Webhook'
      };

      // Act
      const result = await createWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find text channel');
    });

    it('Should return error if channel does not support webhooks', async () => {
      // Arrange
      const channelWithoutWebhooks = {
        id: 'test-channel',
        isTextBased: vi.fn().mockReturnValue(true)
        // Missing createWebhook method
      };
      mockClient.channels.fetch.mockResolvedValue(channelWithoutWebhooks);

      const args = {
        channelId: 'test-channel',
        name: 'Test Webhook'
      };

      // Act
      const result = await createWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Channel type does not support webhooks');
    });
  });

  describe('sendWebhookMessageHandler', () => {
    it('Should successfully send message via webhook', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(mockWebhook);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz',
        content: 'Hello from webhook!',
        username: 'Test Bot',
        avatarURL: 'https://example.com/avatar.png',
        threadId: undefined
      };

      // Act
      const result = await sendWebhookMessageHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Successfully sent webhook message');
      expect(result.content[0].text).toContain('test-webhook-456');

      // Verify API calls
      expect(mockClient.fetchWebhook).toHaveBeenCalledWith('test-webhook-456', 'test-token-xyz');
      expect(mockWebhook.send).toHaveBeenCalledWith({
        content: 'Hello from webhook!',
        username: 'Test Bot',
        avatarURL: 'https://example.com/avatar.png',
        threadId: undefined
      });
    });

    it('Should return error if client is not ready', async () => {
      // Arrange
      mockClient.isReady.mockReturnValue(false);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz',
        content: 'Test message'
      };

      // Act
      const result = await sendWebhookMessageHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
    });

    it('Should return error if webhook does not exist', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(null);

      const args = {
        webhookId: 'invalid-webhook',
        webhookToken: 'test-token',
        content: 'Test message'
      };

      // Act
      const result = await sendWebhookMessageHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find webhook');
      expect(result.content[0].text).toContain('invalid-webhook');
    });

    it('Should send message to specific thread if threadId provided', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(mockWebhook);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz',
        content: 'Message in thread',
        threadId: 'thread-123'
      };

      // Act
      const result = await sendWebhookMessageHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockWebhook.send).toHaveBeenCalledWith({
        content: 'Message in thread',
        username: undefined,
        avatarURL: undefined,
        threadId: 'thread-123'
      });
    });
  });

  describe('deleteWebhookHandler', () => {
    it('Should successfully delete webhook', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(mockWebhook);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz',
        reason: 'Webhook no longer needed'
      };

      // Act
      const result = await deleteWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Successfully deleted webhook');
      expect(result.content[0].text).toContain('test-webhook-456');

      // Verify API calls
      expect(mockClient.fetchWebhook).toHaveBeenCalledWith('test-webhook-456', 'test-token-xyz');
      expect(mockWebhook.delete).toHaveBeenCalledWith('Webhook no longer needed');
    });

    it('Should return error if client is not ready', async () => {
      // Arrange
      mockClient.isReady.mockReturnValue(false);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz'
      };

      // Act
      const result = await deleteWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
    });

    it('Should return error if webhook does not exist', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(null);

      const args = {
        webhookId: 'invalid-webhook',
        webhookToken: 'test-token'
      };

      // Act
      const result = await deleteWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find webhook');
    });

    it('Should use default reason if not provided', async () => {
      // Arrange
      mockClient.fetchWebhook.mockResolvedValue(mockWebhook);

      const args = {
        webhookId: 'test-webhook-456',
        webhookToken: 'test-token-xyz'
        // No reason provided
      };

      // Act
      const result = await deleteWebhookHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockWebhook.delete).toHaveBeenCalledWith('Webhook deleted via API');
    });
  });
});
