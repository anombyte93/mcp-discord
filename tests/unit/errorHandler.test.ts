import { describe, it, expect } from 'vitest';
import { handleDiscordError } from '../../src/errorHandler';

describe('errorHandler', () => {
  describe('handleDiscordError', () => {
    it('should detect privileged intents error', () => {
      // Test case 1: Privileged intent error
      const error = {
        message: 'Privileged intent provided is not enabled or whitelisted',
        code: undefined
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].type).toBe('text');
      expect(response.content[0].text).toContain('Privileged intents are not enabled');
      expect(response.content[0].text).toContain('Message Content');
      expect(response.content[0].text).toContain('Discord Developer Portal');
    });

    it('should detect missing access error with code 50001', () => {
      // Test case 2a: Missing Access error code
      const error = {
        message: 'Missing Access',
        code: 50001
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].type).toBe('text');
      expect(response.content[0].text).toContain('bot is not a member');
      expect(response.content[0].text).toContain('discord.com/oauth2/authorize');
    });

    it('should detect unknown guild error with code 10004', () => {
      // Test case 2b: Unknown Guild error code
      const error = {
        message: 'Unknown Guild',
        code: 10004
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].type).toBe('text');
      expect(response.content[0].text).toContain('bot is not a member');
      expect(response.content[0].text).toContain('discord.com/oauth2/authorize');
    });

    it('should detect rate limit error with code 429', () => {
      // Test case 3a: Rate limit error code
      const error = {
        message: 'Too Many Requests',
        code: 429
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].type).toBe('text');
      expect(response.content[0].text).toContain('rate limit');
      expect(response.content[0].text).toContain('Please wait');
    });

    it('should detect rate limit error in message string', () => {
      // Test case 3b: Rate limit error in message string
      const error = {
        message: 'You are being rate limited',
        code: undefined
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].type).toBe('text');
      expect(response.content[0].text).toContain('rate limit');
    });

    it('should generate invite link with provided clientId', () => {
      // Test custom invite link generation
      const clientId = '123456789';
      const error = {
        message: 'Missing Access',
        code: 50001
      };

      const response = handleDiscordError(error, clientId);

      expect(response.content[0].text).toContain(`client_id=${clientId}`);
      expect(response.content[0].text).toContain('discord.com/oauth2/authorize');
    });

    it('should generate default invite link without clientId', () => {
      // Test default invite link
      const error = {
        message: 'Missing Access',
        code: 50001
      };

      const response = handleDiscordError(error);

      expect(response.content[0].text).toContain('client_id=YOUR_CLIENT_ID');
      expect(response.content[0].text).toContain('discord.com/oauth2/authorize');
    });

    it('should handle string error input', () => {
      // Test string error input
      const error = 'Privileged intent provided is not enabled or whitelisted';

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content[0].text).toContain('Privileged intents are not enabled');
    });

    it('should return generic error for unmapped errors', () => {
      // Test unmapped error
      const error = {
        message: 'Some unknown error occurred',
        code: 999
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].text).toContain('Discord API Error');
      expect(response.content[0].text).toContain('Some unknown error occurred');
    });

    it('should handle null/undefined error gracefully', () => {
      // Test edge case: undefined error
      const error = undefined;

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content).toHaveLength(1);
      expect(response.content[0].text).toContain('Discord API Error');
    });

    it('should detect missing permissions error in message', () => {
      // Test missing permissions error string
      const error = {
        message: 'Missing Permissions to perform this action',
        code: undefined
      };

      const response = handleDiscordError(error);

      expect(response.isError).toBe(true);
      expect(response.content[0].text).toContain('bot is not a member');
    });
  });
});
