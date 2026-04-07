/**
 * Server/Guild tools — proxied to Moll-E daemon
 */

import { GetServerInfoSchema, ListServersSchema, SearchMessagesSchema } from "../schemas.js";
import { ToolContext, ToolResponse } from "./types.js";
import { proxyToMolle } from './proxy.js';

export async function searchMessagesHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { guildId, content, authorId, mentions, has, maxId, minId, channelId, pinned, authorType, sortBy, sortOrder, limit, offset } = SearchMessagesSchema.parse(args);

  const params = new URLSearchParams();
  if (content) params.append('q', content);
  if (authorId) params.append('author_id', authorId);
  if (mentions) params.append('mentions', mentions);
  if (has) params.append('has', has);
  if (maxId) params.append('max_id', maxId);
  if (minId) params.append('min_id', minId);
  if (channelId) params.append('channel_id', channelId);
  if (typeof pinned === 'boolean') params.append('pinned', String(pinned));
  if (authorType) params.append('author_type', authorType);
  if (sortBy) params.append('sort_by', sortBy);
  if (sortOrder) params.append('sort_order', sortOrder);
  params.append('limit', String(limit || 25));
  params.append('offset', String(offset || 0));

  // Use the guild-level search if guildId provided, otherwise channel search
  if (guildId) {
    return proxyToMolle('GET', `/discord/channels/${channelId || guildId}/search?${params.toString()}`);
  }
  return proxyToMolle('GET', `/discord/channels/${channelId}/search?${params.toString()}`);
}

export async function listServersHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  ListServersSchema.parse(args);
  return proxyToMolle('GET', '/discord/guilds');
}

export async function getServerInfoHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { guildId } = GetServerInfoSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}`);
}
