/**
 * Channel management tools — proxied to Moll-E daemon
 */

import { ToolContext, ToolResponse } from "./types.js";
import {
  CreateTextChannelSchema,
  DeleteChannelSchema,
  ReadMessagesSchema,
  CreateCategorySchema,
  EditCategorySchema,
  DeleteCategorySchema,
  EditChannelSchema
} from "../schemas.js";
import { proxyToMolle } from './proxy.js';

export async function createCategoryHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { guildId, name, position, reason } = CreateCategorySchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/categories`, {
    name, position, reason
  });
}

export async function editCategoryHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { categoryId, name, position, reason } = EditCategorySchema.parse(args);
  return proxyToMolle('PATCH', `/discord/channels/${categoryId}`, {
    name, position, reason
  });
}

export async function deleteCategoryHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { categoryId, reason } = DeleteCategorySchema.parse(args);
  return proxyToMolle('DELETE', `/discord/channels/${categoryId}?reason=${encodeURIComponent(reason || '')}`);
}

export async function createTextChannelHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { guildId, channelName, topic, reason } = CreateTextChannelSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/channels`, {
    name: channelName, topic, reason, type: 'text'
  });
}

export async function deleteChannelHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, reason } = DeleteChannelSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/channels/${channelId}?reason=${encodeURIComponent(reason || '')}`);
}

export async function readMessagesHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, limit } = ReadMessagesSchema.parse(args);
  return proxyToMolle('GET', `/discord/channels/${channelId}/messages?limit=${limit || 50}`);
}

export async function editChannelHandler(
  args: unknown,
  _context: ToolContext
): Promise<ToolResponse> {
  const { channelId, parentId, name, topic, position, lockPermissions, reason } = EditChannelSchema.parse(args);
  return proxyToMolle('PATCH', `/discord/channels/${channelId}`, {
    parentId, name, topic, position, lockPermissions, reason
  });
}
