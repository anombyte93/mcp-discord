import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendMessageHandler } from '../../../src/tools/send-message.js';
import { createMockChannel, createMockMessage, MockDiscordClient } from '../__mocks__/discord.js';

describe('sendMessageHandler', () => {
  let mockClient: MockDiscordClient;
  let mockChannel: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockClient = new MockDiscordClient();
    mockChannel = createMockChannel();
  });

  describe('P0: Success cases', () => {
    it('should successfully send message to valid channel', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(mockChannel);
      const args = {
        channelId: '123456789',
        message: 'Hello, Discord!',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].text).toBe('Message successfully sent to channel ID: 123456789');
      expect(mockClient.channels.fetch).toHaveBeenCalledWith('123456789');
      expect(mockChannel.send).toHaveBeenCalledWith({ content: 'Hello, Discord!' });
    });

    it('should support reply-to functionality with valid message ID', async () => {
      // Arrange
      const replyMessageId = 'reply-to-msg-123';
      mockChannel.messages.fetch.mockResolvedValue(createMockMessage({ id: replyMessageId }));
      mockClient.channels.fetch.mockResolvedValue(mockChannel);

      const args = {
        channelId: '123456789',
        message: 'This is a reply',
        replyToMessageId: replyMessageId,
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content[0].text).toContain('as a reply to message ID: reply-to-msg-123');
      expect(mockChannel.messages.fetch).toHaveBeenCalledWith(replyMessageId);
      expect(mockChannel.send).toHaveBeenCalledWith({
        content: 'This is a reply',
        reply: { messageReference: replyMessageId },
      });
    });
  });

  describe('P0: Error cases', () => {
    it('should reject when Discord client not logged in (isReady=false)', async () => {
      // Arrange
      mockClient.setReady(false);
      const args = {
        channelId: '123456789',
        message: 'This should fail',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
      expect(mockClient.channels.fetch).not.toHaveBeenCalled();
    });

    it('should return error for invalid channel ID (null fetch)', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(null);
      const args = {
        channelId: 'invalid-channel-id',
        message: 'This should fail',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Cannot find text channel ID: invalid-channel-id');
      expect(mockClient.channels.fetch).toHaveBeenCalledWith('invalid-channel-id');
    });

    it('should reject reply when message does not exist', async () => {
      // Arrange
      mockChannel.messages.fetch.mockRejectedValue(new Error('Unknown Message'));
      mockClient.channels.fetch.mockResolvedValue(mockChannel);

      const args = {
        channelId: '123456789',
        message: 'Reply attempt',
        replyToMessageId: 'nonexistent-msg',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Cannot find message with ID: nonexistent-msg in channel 123456789');
      expect(mockChannel.messages.fetch).toHaveBeenCalledWith('nonexistent-msg');
      expect(mockChannel.send).not.toHaveBeenCalled();
    });
  });

  describe('P0: Edge cases', () => {
    it('should handle non-text-based channel gracefully', async () => {
      // Arrange
      const voiceChannel = {
        id: 'voice-123',
        type: 2, // Voice channel
        isTextBased: vi.fn(() => false),
      };
      mockClient.channels.fetch.mockResolvedValue(voiceChannel);

      const args = {
        channelId: 'voice-123',
        message: 'Cannot send here',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Cannot find text channel ID: voice-123');
    });

    it('should handle channel without send method', async () => {
      // Arrange
      const channelWithoutSend = {
        id: 'channel-no-send',
        isTextBased: vi.fn(() => true),
        // No send method
      };
      mockClient.channels.fetch.mockResolvedValue(channelWithoutSend);

      const args = {
        channelId: 'channel-no-send',
        message: 'Should fail',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('This channel type does not support sending messages');
    });

    it('should handle channel without messages property for reply', async () => {
      // Arrange
      const channelWithoutMessages = createMockChannel();
      delete channelWithoutMessages.messages;
      mockClient.channels.fetch.mockResolvedValue(channelWithoutMessages);

      const args = {
        channelId: '123456789',
        message: 'Reply attempt',
        replyToMessageId: 'msg-123',
      };

      // Act
      const result = await sendMessageHandler(args, { client: mockClient as any });

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('This channel type does not support message replies');
    });
  });
});
