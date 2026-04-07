/**
 * Voice channel tools — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

const createVoiceChannelSchema = z.object({
  guildId: z.string(),
  name: z.string(),
  categoryId: z.string().optional(),
  userLimit: z.number().min(0).max(99).optional(),
  bitrate: z.number().min(8000).max(384000).optional(),
  reason: z.string().optional()
});

const editVoiceChannelSchema = z.object({
  channelId: z.string(),
  name: z.string().optional(),
  userLimit: z.number().min(0).max(99).optional(),
  bitrate: z.number().min(8000).max(384000).optional(),
  categoryId: z.string().optional(),
  reason: z.string().optional()
});

const moveMemberSchema = z.object({
  guildId: z.string(),
  userId: z.string(),
  channelId: z.string().nullable(),
  reason: z.string().optional()
});

const setMemberVoiceStateSchema = z.object({
  guildId: z.string(),
  userId: z.string(),
  mute: z.boolean().optional(),
  deaf: z.boolean().optional(),
  reason: z.string().optional()
});

const getVoiceStateSchema = z.object({
  guildId: z.string(),
  channelId: z.string().optional()
});

const disconnectMembersSchema = z.object({
  guildId: z.string(),
  channelId: z.string(),
  reason: z.string().optional()
});

export async function createVoiceChannelHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, name, categoryId, userLimit, bitrate, reason } = createVoiceChannelSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/channels`, {
    name, type: 'voice', categoryId, userLimit, bitrate, reason
  });
}

export async function editVoiceChannelHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { channelId, ...rest } = editVoiceChannelSchema.parse(args);
  return proxyToMolle('PATCH', `/discord/channels/${channelId}`, rest);
}

export async function moveMemberHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, channelId, reason } = moveMemberSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/members/${userId}/voice`, {
    channelId, reason
  });
}

export async function setMemberVoiceStateHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, mute, deaf, reason } = setMemberVoiceStateSchema.parse(args);
  return proxyToMolle('PATCH', `/discord/guilds/${guildId}/members/${userId}/voice`, {
    mute, deaf, reason
  });
}

export async function getVoiceStateHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, channelId } = getVoiceStateSchema.parse(args);
  const path = channelId
    ? `/discord/guilds/${guildId}/voice?channelId=${channelId}`
    : `/discord/guilds/${guildId}/voice`;
  return proxyToMolle('GET', path);
}

export async function disconnectAllHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, channelId, reason } = disconnectMembersSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/voice/disconnect-all`, {
    channelId, reason
  });
}
