/**
 * Webhook tools — proxied to Moll-E daemon
 */

import { z } from "zod";
import { ToolContext, ToolResponse } from "./types.js";
import {
  CreateWebhookSchema,
  SendWebhookMessageSchema,
  EditWebhookSchema,
  DeleteWebhookSchema
} from "../schemas.js";
import { proxyToMolle } from './proxy.js';

const listGuildWebhooksSchema = z.object({ guildId: z.string() });
const listChannelWebhooksSchema = z.object({ channelId: z.string() });
const getWebhookSchema = z.object({
  webhookId: z.string(),
  webhookToken: z.string().optional()
});

export async function createWebhookHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { channelId, name, avatar, reason } = CreateWebhookSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${channelId}/webhooks`, { name, avatar, reason });
}

export async function sendWebhookMessageHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { webhookId, webhookToken, content, username, avatarURL, threadId } = SendWebhookMessageSchema.parse(args);
  return proxyToMolle('POST', `/discord/webhooks/${webhookId}/execute`, {
    token: webhookToken, content, username, avatarURL, threadId
  });
}

export async function editWebhookHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { webhookId, webhookToken, name, avatar, channelId, reason } = EditWebhookSchema.parse(args);
  return proxyToMolle('PATCH', `/discord/webhooks/${webhookId}`, {
    token: webhookToken, name, avatar, channelId, reason
  });
}

export async function deleteWebhookHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { webhookId, webhookToken, reason } = DeleteWebhookSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/webhooks/${webhookId}?token=${webhookToken || ''}&reason=${encodeURIComponent(reason || '')}`);
}

export async function listGuildWebhooksHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { guildId } = listGuildWebhooksSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/webhooks`);
}

export async function listChannelWebhooksHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { channelId } = listChannelWebhooksSchema.parse(args);
  return proxyToMolle('GET', `/discord/channels/${channelId}/webhooks`);
}

export async function getWebhookHandler(args: unknown, _context: ToolContext): Promise<ToolResponse> {
  const { webhookId, webhookToken } = getWebhookSchema.parse(args);
  return proxyToMolle('GET', `/discord/webhooks/${webhookId}${webhookToken ? `?token=${webhookToken}` : ''}`);
}
