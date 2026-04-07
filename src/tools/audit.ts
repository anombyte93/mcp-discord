/**
 * Audit log tools — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

const getAuditLogsSchema = z.object({
  guildId: z.string(),
  limit: z.number().min(1).max(100).optional(),
  type: z.number().optional(),
  userId: z.string().optional(),
  before: z.string().optional()
});

export async function getAuditLogsHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, limit, type, userId, before } = getAuditLogsSchema.parse(args);
  const params = new URLSearchParams();
  if (limit) params.append('limit', String(limit));
  if (type !== undefined) params.append('type', String(type));
  if (userId) params.append('userId', userId);
  if (before) params.append('before', before);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/audit-logs?${params.toString()}`);
}

export async function getModerationLogsHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, limit } = z.object({
    guildId: z.string(),
    limit: z.number().min(1).max(100).optional()
  }).parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/audit-logs?type=moderation&limit=${limit || 50}`);
}
