/**
 * Forum tools — proxied to Moll-E daemon
 */

import { GetForumChannelsSchema, CreateForumPostSchema, GetForumPostSchema, ReplyToForumSchema, DeleteForumPostSchema } from '../schemas.js';
import { ToolHandler } from './types.js';
import { proxyToMolle } from './proxy.js';

export const getForumChannelsHandler: ToolHandler = async (args, _ctx) => {
  const { guildId } = GetForumChannelsSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/forums`);
};

export const createForumPostHandler: ToolHandler = async (args, _ctx) => {
  const { forumChannelId, title, content, tags } = CreateForumPostSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${forumChannelId}/threads`, {
    name: title, content, tags
  });
};

export const getForumPostHandler: ToolHandler = async (args, _ctx) => {
  const { threadId } = GetForumPostSchema.parse(args);
  return proxyToMolle('GET', `/discord/channels/${threadId}/thread`);
};

export const replyToForumHandler: ToolHandler = async (args, _ctx) => {
  const { threadId, message } = ReplyToForumSchema.parse(args);
  return proxyToMolle('POST', `/discord/channels/${threadId}/messages`, {
    content: message
  });
};

export const deleteForumPostHandler: ToolHandler = async (args, _ctx) => {
  const { threadId, reason } = DeleteForumPostSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/channels/${threadId}?reason=${encodeURIComponent(reason || '')}`);
};
