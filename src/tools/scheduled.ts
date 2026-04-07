/**
 * Scheduled message tools — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

const scheduleMessageSchema = z.object({
  channelId: z.string(),
  message: z.string(),
  delayMinutes: z.number().min(1).max(10080),
  reason: z.string().optional()
});

const scheduleAnnouncementSchema = z.object({
  channelId: z.string(),
  title: z.string(),
  content: z.string(),
  color: z.string().optional(),
  delayMinutes: z.number().min(1).max(10080),
  mentionRole: z.string().optional(),
  mentionEveryone: z.boolean().optional(),
  reason: z.string().optional()
});

const cancelScheduledSchema = z.object({
  scheduleId: z.string()
});

const listScheduledSchema = z.object({
  channelId: z.string().optional(),
  limit: z.number().min(1).max(100).optional()
});

export async function scheduleMessageHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const parsed = scheduleMessageSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${parsed.channelId}/scheduled`, {
    type: 'message',
    message: parsed.message,
    delayMinutes: parsed.delayMinutes,
    reason: parsed.reason
  });
}

export async function scheduleAnnouncementHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const parsed = scheduleAnnouncementSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${parsed.channelId}/scheduled`, {
    type: 'announcement',
    ...parsed
  });
}

export async function cancelScheduledHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { scheduleId } = cancelScheduledSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/scheduled/${scheduleId}`);
}

export async function listScheduledHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { channelId, limit } = listScheduledSchema.parse(args);
  const params = new URLSearchParams();
  if (channelId) params.append('channelId', channelId);
  if (limit) params.append('limit', String(limit));
  return proxyToMolle('GET', `/discord/scheduled?${params.toString()}`);
}

// No-op in proxy mode — Moll-E daemon handles persistence
export async function restoreScheduledMessages(_client: unknown): Promise<number> {
  return 0;
}
