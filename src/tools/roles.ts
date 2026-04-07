/**
 * Role management tools — proxied to Moll-E daemon
 */

import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { proxyToMolle } from './proxy.js';

const listRolesSchema = z.object({ guildId: z.string() });
const getRoleSchema = z.object({ guildId: z.string(), roleId: z.string() });
const createRoleSchema = z.object({
  guildId: z.string(),
  name: z.string(),
  color: z.string().optional(),
  hoist: z.boolean().optional(),
  mentionable: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
  reason: z.string().optional()
});
const editRoleSchema = z.object({
  guildId: z.string(),
  roleId: z.string(),
  name: z.string().optional(),
  color: z.string().optional(),
  hoist: z.boolean().optional(),
  mentionable: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
  position: z.number().optional(),
  reason: z.string().optional()
});
const deleteRoleSchema = z.object({
  guildId: z.string(),
  roleId: z.string(),
  reason: z.string().optional()
});
const assignRoleSchema = z.object({
  guildId: z.string(),
  userId: z.string(),
  roleId: z.string(),
  reason: z.string().optional()
});
const removeRoleSchema = z.object({
  guildId: z.string(),
  userId: z.string(),
  roleId: z.string(),
  reason: z.string().optional()
});
const getMemberRolesSchema = z.object({ guildId: z.string(), userId: z.string() });
const getRoleMembersSchema = z.object({ guildId: z.string(), roleId: z.string() });
const bulkAssignRoleSchema = z.object({
  guildId: z.string(),
  roleId: z.string(),
  userIds: z.array(z.string()),
  reason: z.string().optional()
});

export async function listRolesHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId } = listRolesSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/roles`);
}

export async function getRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, roleId } = getRoleSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/roles?roleId=${roleId}`);
}

export async function createRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, ...rest } = createRoleSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/roles`, rest);
}

export async function editRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, roleId, ...rest } = editRoleSchema.parse(args);
  return proxyToMolle('PATCH', `/discord/guilds/${guildId}/roles/${roleId}`, rest);
}

export async function deleteRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, roleId, reason } = deleteRoleSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/guilds/${guildId}/roles/${roleId}?reason=${encodeURIComponent(reason || '')}`);
}

export async function assignRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, roleId, reason } = assignRoleSchema.parse(args);
  return proxyToMolle('PUT', `/discord/guilds/${guildId}/members/${userId}/roles/${roleId}`, { reason });
}

export async function removeRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId, roleId, reason } = removeRoleSchema.parse(args);
  return proxyToMolle('DELETE', `/discord/guilds/${guildId}/members/${userId}/roles/${roleId}?reason=${encodeURIComponent(reason || '')}`);
}

export async function getMemberRolesHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, userId } = getMemberRolesSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/members/${userId}/roles`);
}

export async function getRoleMembersHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, roleId } = getRoleMembersSchema.parse(args);
  return proxyToMolle('GET', `/discord/guilds/${guildId}/roles/${roleId}/members`);
}

export async function bulkAssignRoleHandler(args: unknown, _ctx: ToolContext): Promise<ToolResponse> {
  const { guildId, roleId, userIds, reason } = bulkAssignRoleSchema.parse(args);
  return proxyToMolle('POST', `/discord/guilds/${guildId}/roles/${roleId}/bulk-assign`, { userIds, reason });
}
