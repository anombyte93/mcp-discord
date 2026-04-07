/**
 * Reaction & message delete tools — proxied to Moll-E daemon
 */

import { ToolContext, ToolResponse } from "./types.js";
import {
  AddReactionSchema,
  AddMultipleReactionsSchema,
  RemoveReactionSchema,
  DeleteMessageSchema
} from "../schemas.js";
import { proxyToMolle } from './proxy.js';

export async function addReactionHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, emoji } = AddReactionSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${channelId}/messages/${messageId}/reactions`, {
    emoji
  });
}

export async function addMultipleReactionsHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, emojis } = AddMultipleReactionsSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${channelId}/messages/${messageId}/reactions`, {
    emojis
  });
}

export async function removeReactionHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, emoji, userId } = RemoveReactionSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}?userId=${userId || ''}`);
}

export async function deleteMessageHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, messageId, reason } = DeleteMessageSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/channels/${channelId}/messages/${messageId}?reason=${encodeURIComponent(reason || '')}`);
}
