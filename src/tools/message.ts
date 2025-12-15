/**
 * Message Edit Tool - [M2] Improvement
 * Adds the missing message editing capability
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { formatErrorResponse } from '../errors.js';
import { info } from '../logger.js';
import { TextChannel, NewsChannel, ThreadChannel } from 'discord.js';

// [S2] Discord ID validation schema
const discordIdSchema = z.string().regex(/^\d{17,20}$/, 'Invalid Discord ID format (must be 17-20 digits)');

const editMessageSchema = z.object({
  channelId: discordIdSchema,
  messageId: discordIdSchema,
  content: z.string().min(1).max(2000).optional(),
  suppressEmbeds: z.boolean().optional()
});

/**
 * Edit an existing message
 */
export async function editMessageHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, messageId, content, suppressEmbeds } = editMessageSchema.parse(args);
    const { client } = ctx;

    // Fetch the channel
    const channel = await client.channels.fetch(channelId);
    if (!channel) {
      return {
        content: [{ type: 'text', text: `Channel not found: ${channelId}` }],
        isError: true
      };
    }

    // Verify it's a text-based channel
    if (!channel.isTextBased()) {
      return {
        content: [{ type: 'text', text: 'Channel is not a text-based channel' }],
        isError: true
      };
    }

    // Fetch the message
    const textChannel = channel as TextChannel | NewsChannel | ThreadChannel;
    const message = await textChannel.messages.fetch(messageId);

    if (!message) {
      return {
        content: [{ type: 'text', text: `Message not found: ${messageId}` }],
        isError: true
      };
    }

    // Verify the bot owns this message
    if (message.author.id !== client.user?.id) {
      return {
        content: [{ type: 'text', text: 'Cannot edit messages not sent by this bot' }],
        isError: true
      };
    }

    // Build edit options
    const editOptions: { content?: string; flags?: number } = {};
    if (content !== undefined) {
      editOptions.content = content;
    }
    if (suppressEmbeds !== undefined) {
      editOptions.flags = suppressEmbeds ? 4 : 0; // 4 = SUPPRESS_EMBEDS
    }

    // Edit the message
    const editedMessage = await message.edit(editOptions);

    info(`Edited message ${messageId} in channel ${channelId}`, {
      channelId,
      messageId,
      newContentLength: content?.length
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          messageId: editedMessage.id,
          channelId: editedMessage.channelId,
          content: editedMessage.content,
          editedAt: editedMessage.editedAt?.toISOString()
        }, null, 2)
      }]
    };
  } catch (error) {
    return formatErrorResponse(error);
  }
}
