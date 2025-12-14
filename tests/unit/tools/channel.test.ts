import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Client, Guild, TextChannel, ChannelType } from 'discord.js';
import {
  createTextChannelHandler,
  deleteChannelHandler
} from '../../../src/tools/channel.js';
import { ToolContext } from '../../../src/tools/types.js';

// Mock Discord.js
vi.mock('discord.js', () => ({
  Client: vi.fn(),
  Guild: vi.fn(),
  TextChannel: vi.fn(),
  ChannelType: {
    GuildText: 0,
    GuildCategory: 4
  }
}));

describe('Channel Handlers', () => {
  let mockClient: any;
  let mockContext: ToolContext;
  let mockGuild: any;
  let mockChannel: any;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Setup mock client
    mockClient = {
      isReady: vi.fn().mockReturnValue(true),
      guilds: {
        fetch: vi.fn()
      },
      channels: {
        fetch: vi.fn()
      }
    };

    mockContext = {
      client: mockClient
    };

    // Setup mock guild
    mockGuild = {
      id: 'test-guild-123',
      channels: {
        create: vi.fn()
      }
    };

    // Setup mock channel
    mockChannel = {
      id: 'test-channel-456',
      name: 'test-channel',
      isTextBased: vi.fn().mockReturnValue(true),
      delete: vi.fn()
    };
  });

  describe('createTextChannelHandler', () => {
    it('Should successfully create text channel', async () => {
      // Arrange
      mockClient.guilds.fetch.mockResolvedValue(mockGuild);
      mockGuild.channels.create.mockResolvedValue(mockChannel);

      const args = {
        guildId: 'test-guild-123',
        channelName: 'test-channel',
        topic: 'A test channel',
        reason: 'Testing channel creation'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Successfully created text channel');
      expect(result.content[0].text).toContain('test-channel');
      expect(result.content[0].text).toContain('test-channel-456');

      // Verify API calls
      expect(mockClient.guilds.fetch).toHaveBeenCalledWith('test-guild-123');
      expect(mockGuild.channels.create).toHaveBeenCalledWith({
        name: 'test-channel',
        type: 0, // ChannelType.GuildText
        topic: 'A test channel',
        reason: 'Testing channel creation'
      });
    });

    it('Should create channel without optional parameters', async () => {
      // Arrange
      mockClient.guilds.fetch.mockResolvedValue(mockGuild);
      mockGuild.channels.create.mockResolvedValue(mockChannel);

      const args = {
        guildId: 'test-guild-123',
        channelName: 'simple-channel'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content[0].text).toContain('Successfully created text channel');

      // Verify API calls include minimal required params
      expect(mockGuild.channels.create).toHaveBeenCalledWith({
        name: 'simple-channel',
        type: 0
      });
    });

    it('Should return error if client is not ready', async () => {
      // Arrange
      mockClient.isReady.mockReturnValue(false);

      const args = {
        guildId: 'test-guild-123',
        channelName: 'test-channel'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
    });

    it('Should return error if guild does not exist', async () => {
      // Arrange
      mockClient.guilds.fetch.mockResolvedValue(null);

      const args = {
        guildId: 'invalid-guild',
        channelName: 'test-channel'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find guild');
      expect(result.content[0].text).toContain('invalid-guild');
    });

    it('Should include topic in channel creation if provided', async () => {
      // Arrange
      mockClient.guilds.fetch.mockResolvedValue(mockGuild);
      mockGuild.channels.create.mockResolvedValue(mockChannel);

      const args = {
        guildId: 'test-guild-123',
        channelName: 'announcements',
        topic: 'Important announcements'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockGuild.channels.create).toHaveBeenCalledWith(
        expect.objectContaining({
          topic: 'Important announcements'
        })
      );
    });

    it('Should include reason in channel creation if provided', async () => {
      // Arrange
      mockClient.guilds.fetch.mockResolvedValue(mockGuild);
      mockGuild.channels.create.mockResolvedValue(mockChannel);

      const args = {
        guildId: 'test-guild-123',
        channelName: 'test-channel',
        reason: 'Audit trail test'
      };

      // Act
      const result = await createTextChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockGuild.channels.create).toHaveBeenCalledWith(
        expect.objectContaining({
          reason: 'Audit trail test'
        })
      );
    });
  });

  describe('deleteChannelHandler', () => {
    it('Should successfully delete channel', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(mockChannel);

      const args = {
        channelId: 'test-channel-456',
        reason: 'No longer needed'
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Successfully deleted channel');
      expect(result.content[0].text).toContain('test-channel-456');

      // Verify API calls
      expect(mockClient.channels.fetch).toHaveBeenCalledWith('test-channel-456');
      expect(mockChannel.delete).toHaveBeenCalledWith('No longer needed');
    });

    it('Should return error if client is not ready', async () => {
      // Arrange
      mockClient.isReady.mockReturnValue(false);

      const args = {
        channelId: 'test-channel-456'
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Discord client not logged in.');
    });

    it('Should return error if channel does not exist', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(null);

      const args = {
        channelId: 'invalid-channel'
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Cannot find channel');
      expect(result.content[0].text).toContain('invalid-channel');
    });

    it('Should return error if channel does not support deletion', async () => {
      // Arrange
      const channelWithoutDelete = {
        id: 'test-channel',
        // Missing delete method
      };
      mockClient.channels.fetch.mockResolvedValue(channelWithoutDelete);

      const args = {
        channelId: 'test-channel'
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('This channel type does not support deletion');
    });

    it('Should use default reason if not provided', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(mockChannel);

      const args = {
        channelId: 'test-channel-456'
        // No reason provided
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockChannel.delete).toHaveBeenCalledWith('Channel deleted via API');
    });

    it('Should pass custom reason to delete method', async () => {
      // Arrange
      mockClient.channels.fetch.mockResolvedValue(mockChannel);

      const args = {
        channelId: 'test-channel-456',
        reason: 'Server reorganization'
      };

      // Act
      const result = await deleteChannelHandler(args, mockContext);

      // Assert
      expect(result.isError).toBeUndefined();
      expect(mockChannel.delete).toHaveBeenCalledWith('Server reorganization');
    });
  });
});
