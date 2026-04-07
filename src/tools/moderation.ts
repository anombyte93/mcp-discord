/**
 * Moderation tools — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';
import { discordIdSchema, reasonSchema } from '../schemas.js';

const kickSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  reason: reasonSchema
});

const banSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  reason: reasonSchema,
  deleteMessageDays: z.number().min(0).max(7).optional()
});

const unbanSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  reason: reasonSchema
});

const timeoutSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  durationMinutes: z.number().min(1).max(40320),
  reason: reasonSchema
});

const removeTimeoutSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  reason: reasonSchema
});

const getBansSchema = z.object({
  guildId: discordIdSchema,
  limit: z.number().min(1).max(1000).optional()
});

const warnSchema = z.object({
  guildId: discordIdSchema,
  userId: discordIdSchema,
  reason: z.string().min(1, 'Warning reason is required'),
  channelId: discordIdSchema.optional()
});

export async function kickMemberHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, reason } = kickSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/kick`, { userId, reason });
}

export async function banUserHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, reason, deleteMessageDays } = banSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/ban`, { userId, reason, deleteMessageDays });
}

export async function unbanUserHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, reason } = unbanSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/guilds/${guildId}/bans/${userId}?reason=${encodeURIComponent(reason || '')}`);
}

export async function timeoutMemberHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, durationMinutes, reason } = timeoutSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/timeout`, { userId, durationMinutes, reason });
}

export async function removeTimeoutHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, reason } = removeTimeoutSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/timeout`, { userId, durationMinutes: 0, reason });
}

export async function listBansHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, limit } = getBansSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/bans?limit=${limit || 100}`);
}

export async function warnUserHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, reason, channelId } = warnSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/warn`, { userId, reason, channelId });
}
