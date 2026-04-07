/**
 * Message Edit Tool — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

const discordIdSchema = z.string().regex(/^\d{17,20}$/, 'Invalid Discord ID format (must be 17-20 digits)');

const editMessageSchema = z.object({
  channelId: discordIdSchema,
  messageId: discordIdSchema,
  content: z.string().min(1).max(2000).optional(),
  suppressEmbeds: z.boolean().optional()
});

export async function editMessageHandler(
  args: unknown,
  _ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, content, suppressEmbeds } = editMessageSchema.parse(args);

  return proxyToMolle('PATCH', `/discord/channels/${channelId}/messages/${messageId}`, {
    content,
    suppressEmbeds
  });
}
