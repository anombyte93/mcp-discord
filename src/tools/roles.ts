import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { info, error } from '../logger.js';
import { Role, GuildMember, PermissionFlagsBits, PermissionsBitField } from 'discord.js';

// Schemas for validation
const listRolesSchema = z.object({
  guildId: z.string()
});

const getRoleSchema = z.object({
  guildId: z.string(),
  roleId: z.string()
});

const createRoleSchema = z.object({
  guildId: z.string(),
  name: z.string(),
  color: z.string().optional(), // Hex color like "#FF0000" or "Red"
  hoist: z.boolean().optional(), // Display separately in member list
  mentionable: z.boolean().optional(),
  permissions: z.array(z.string()).optional(), // Array of permission names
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

const getMemberRolesSchema = z.object({
  guildId: z.string(),
  userId: z.string()
});

const getRoleMembersSchema = z.object({
  guildId: z.string(),
  roleId: z.string()
});

const bulkAssignRoleSchema = z.object({
  guildId: z.string(),
  roleId: z.string(),
  userIds: z.array(z.string()),
  reason: z.string().optional()
});

// Permission name mapping
const PERMISSION_MAP: Record<string, bigint> = {
  'ADMINISTRATOR': PermissionFlagsBits.Administrator,
  'MANAGE_GUILD': PermissionFlagsBits.ManageGuild,
  'MANAGE_ROLES': PermissionFlagsBits.ManageRoles,
  'MANAGE_CHANNELS': PermissionFlagsBits.ManageChannels,
  'KICK_MEMBERS': PermissionFlagsBits.KickMembers,
  'BAN_MEMBERS': PermissionFlagsBits.BanMembers,
  'MANAGE_MESSAGES': PermissionFlagsBits.ManageMessages,
  'MANAGE_NICKNAMES': PermissionFlagsBits.ManageNicknames,
  'MODERATE_MEMBERS': PermissionFlagsBits.ModerateMembers,
  'VIEW_AUDIT_LOG': PermissionFlagsBits.ViewAuditLog,
  'VIEW_CHANNEL': PermissionFlagsBits.ViewChannel,
  'SEND_MESSAGES': PermissionFlagsBits.SendMessages,
  'SEND_TTS_MESSAGES': PermissionFlagsBits.SendTTSMessages,
  'EMBED_LINKS': PermissionFlagsBits.EmbedLinks,
  'ATTACH_FILES': PermissionFlagsBits.AttachFiles,
  'READ_MESSAGE_HISTORY': PermissionFlagsBits.ReadMessageHistory,
  'MENTION_EVERYONE': PermissionFlagsBits.MentionEveryone,
  'USE_EXTERNAL_EMOJIS': PermissionFlagsBits.UseExternalEmojis,
  'ADD_REACTIONS': PermissionFlagsBits.AddReactions,
  'CONNECT': PermissionFlagsBits.Connect,
  'SPEAK': PermissionFlagsBits.Speak,
  'MUTE_MEMBERS': PermissionFlagsBits.MuteMembers,
  'DEAFEN_MEMBERS': PermissionFlagsBits.DeafenMembers,
  'MOVE_MEMBERS': PermissionFlagsBits.MoveMembers,
  'USE_VAD': PermissionFlagsBits.UseVAD,
  'PRIORITY_SPEAKER': PermissionFlagsBits.PrioritySpeaker,
  'STREAM': PermissionFlagsBits.Stream,
  'CREATE_INSTANT_INVITE': PermissionFlagsBits.CreateInstantInvite,
  'CHANGE_NICKNAME': PermissionFlagsBits.ChangeNickname,
  'MANAGE_WEBHOOKS': PermissionFlagsBits.ManageWebhooks,
  'MANAGE_EMOJIS_AND_STICKERS': PermissionFlagsBits.ManageGuildExpressions,
  'USE_APPLICATION_COMMANDS': PermissionFlagsBits.UseApplicationCommands,
  'MANAGE_EVENTS': PermissionFlagsBits.ManageEvents,
  'MANAGE_THREADS': PermissionFlagsBits.ManageThreads,
  'CREATE_PUBLIC_THREADS': PermissionFlagsBits.CreatePublicThreads,
  'CREATE_PRIVATE_THREADS': PermissionFlagsBits.CreatePrivateThreads,
  'SEND_MESSAGES_IN_THREADS': PermissionFlagsBits.SendMessagesInThreads,
  'USE_EXTERNAL_STICKERS': PermissionFlagsBits.UseExternalStickers
};

/**
 * Convert permission names to bitfield
 */
function parsePermissions(permissions: string[]): bigint {
  let bits = BigInt(0);
  for (const perm of permissions) {
    const permUpper = perm.toUpperCase().replace(/ /g, '_');
    if (PERMISSION_MAP[permUpper]) {
      bits |= PERMISSION_MAP[permUpper];
    }
  }
  return bits;
}

/**
 * Format role data for response
 */
function formatRole(role: Role) {
  return {
    id: role.id,
    name: role.name,
    color: role.hexColor,
    position: role.position,
    hoist: role.hoist,
    mentionable: role.mentionable,
    managed: role.managed, // Bot roles, integration roles
    permissions: role.permissions.toArray(),
    memberCount: role.members.size,
    createdAt: role.createdAt.toISOString()
  };
}

/**
 * List all roles in a guild
 */
export async function listRolesHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId } = listRolesSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const roles = guild.roles.cache
    .sort((a, b) => b.position - a.position)
    .map(role => formatRole(role));

  info(`Listed ${roles.length} roles in ${guild.name}`, {
    guildId,
    roleCount: roles.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        guildId,
        guildName: guild.name,
        roleCount: roles.length,
        roles
      }, null, 2)
    }]
  };
}

/**
 * Get detailed info about a specific role
 */
export async function getRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, roleId } = getRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found in guild ${guildId}`
      }],
      isError: true
    };
  }

  // Get members with this role
  const members = role.members.map((m: GuildMember) => ({
    id: m.id,
    tag: m.user.tag,
    nickname: m.nickname
  }));

  info(`Got role info for ${role.name}`, {
    guildId,
    roleId,
    memberCount: members.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        ...formatRole(role),
        members: members.slice(0, 100), // Limit to first 100 members
        totalMembers: members.length
      }, null, 2)
    }]
  };
}

/**
 * Create a new role
 */
export async function createRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, name, color, hoist, mentionable, permissions, reason } = createRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);

  const roleData: {
    name: string;
    color?: number;
    hoist?: boolean;
    mentionable?: boolean;
    permissions?: bigint;
    reason?: string;
  } = {
    name,
    reason: reason || 'Created via MCP'
  };

  if (color) {
    // Handle hex colors
    if (color.startsWith('#')) {
      roleData.color = parseInt(color.slice(1), 16);
    } else {
      // Try parsing as a number
      roleData.color = parseInt(color, 16);
    }
  }

  if (hoist !== undefined) roleData.hoist = hoist;
  if (mentionable !== undefined) roleData.mentionable = mentionable;
  if (permissions) {
    roleData.permissions = parsePermissions(permissions);
  }

  const role = await guild.roles.create(roleData);

  info(`Created role ${role.name} in ${guild.name}`, {
    guildId,
    roleId: role.id,
    name: role.name
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        message: `Role "${role.name}" created successfully`,
        role: formatRole(role)
      }, null, 2)
    }]
  };
}

/**
 * Edit an existing role
 */
export async function editRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, roleId, name, color, hoist, mentionable, permissions, position, reason } = editRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (hoist !== undefined) updates.hoist = hoist;
  if (mentionable !== undefined) updates.mentionable = mentionable;

  if (color !== undefined) {
    if (color.startsWith('#')) {
      updates.color = parseInt(color.slice(1), 16);
    } else {
      updates.color = parseInt(color, 16);
    }
  }

  if (permissions !== undefined) {
    updates.permissions = parsePermissions(permissions);
  }

  if (position !== undefined) {
    updates.position = position;
  }

  await role.edit({ ...updates, reason: reason || 'Edited via MCP' });

  info(`Edited role ${role.name}`, {
    guildId,
    roleId,
    updates: Object.keys(updates)
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        message: `Role "${role.name}" updated`,
        role: formatRole(role)
      }, null, 2)
    }]
  };
}

/**
 * Delete a role
 */
export async function deleteRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, roleId, reason } = deleteRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  const roleName = role.name;
  await role.delete(reason || 'Deleted via MCP');

  info(`Deleted role ${roleName} from ${guild.name}`, {
    guildId,
    roleId,
    roleName
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        message: `Role "${roleName}" has been deleted`,
        guildId,
        roleId,
        roleName
      }, null, 2)
    }]
  };
}

/**
 * Assign a role to a member
 */
export async function assignRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, userId, roleId, reason } = assignRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  if (member.roles.cache.has(roleId)) {
    return {
      content: [{
        type: 'text',
        text: `${member.user.tag} already has the role "${role.name}"`
      }],
      isError: true
    };
  }

  await member.roles.add(role, reason || 'Role assigned via MCP');

  info(`Assigned role ${role.name} to ${member.user.tag}`, {
    guildId,
    userId,
    roleId,
    roleName: role.name
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        message: `Role "${role.name}" assigned to ${member.user.tag}`,
        userId,
        userTag: member.user.tag,
        roleId,
        roleName: role.name
      }, null, 2)
    }]
  };
}

/**
 * Remove a role from a member
 */
export async function removeRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, userId, roleId, reason } = removeRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  if (!member.roles.cache.has(roleId)) {
    return {
      content: [{
        type: 'text',
        text: `${member.user.tag} doesn't have the role "${role.name}"`
      }],
      isError: true
    };
  }

  await member.roles.remove(role, reason || 'Role removed via MCP');

  info(`Removed role ${role.name} from ${member.user.tag}`, {
    guildId,
    userId,
    roleId,
    roleName: role.name
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        message: `Role "${role.name}" removed from ${member.user.tag}`,
        userId,
        userTag: member.user.tag,
        roleId,
        roleName: role.name
      }, null, 2)
    }]
  };
}

/**
 * Get all roles for a member
 */
export async function getMemberRolesHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, userId } = getMemberRolesSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);

  const roles = member.roles.cache
    .filter(r => r.id !== guild.id) // Exclude @everyone
    .sort((a, b) => b.position - a.position)
    .map(role => ({
      id: role.id,
      name: role.name,
      color: role.hexColor,
      position: role.position,
      hoist: role.hoist
    }));

  info(`Got roles for ${member.user.tag}`, {
    guildId,
    userId,
    roleCount: roles.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        userId,
        userTag: member.user.tag,
        nickname: member.nickname,
        guildId,
        guildName: guild.name,
        roleCount: roles.length,
        roles
      }, null, 2)
    }]
  };
}

/**
 * Get all members with a specific role
 */
export async function getRoleMembersHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, roleId } = getRoleMembersSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  const members = role.members.map((m: GuildMember) => ({
    id: m.id,
    tag: m.user.tag,
    nickname: m.nickname,
    joinedAt: m.joinedAt?.toISOString()
  }));

  info(`Got ${members.length} members with role ${role.name}`, {
    guildId,
    roleId,
    memberCount: members.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        roleId,
        roleName: role.name,
        roleColor: role.hexColor,
        guildId,
        guildName: guild.name,
        memberCount: members.length,
        members
      }, null, 2)
    }]
  };
}

/**
 * Bulk assign a role to multiple members
 */
export async function bulkAssignRoleHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, roleId, userIds, reason } = bulkAssignRoleSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const role = await guild.roles.fetch(roleId);

  if (!role) {
    return {
      content: [{
        type: 'text',
        text: `Role ${roleId} not found`
      }],
      isError: true
    };
  }

  const results = {
    success: [] as string[],
    alreadyHad: [] as string[],
    failed: [] as { userId: string; error: string }[]
  };

  for (const userId of userIds) {
    try {
      const member = await guild.members.fetch(userId);

      if (member.roles.cache.has(roleId)) {
        results.alreadyHad.push(member.user.tag);
        continue;
      }

      await member.roles.add(role, reason || 'Bulk role assignment via MCP');
      results.success.push(member.user.tag);
    } catch (err) {
      results.failed.push({
        userId,
        error: err instanceof Error ? err.message : 'Unknown error'
      });
    }
  }

  info(`Bulk assigned role ${role.name} to ${results.success.length} members`, {
    guildId,
    roleId,
    successCount: results.success.length,
    alreadyHadCount: results.alreadyHad.length,
    failedCount: results.failed.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        roleId,
        roleName: role.name,
        guildId,
        guildName: guild.name,
        totalRequested: userIds.length,
        assigned: results.success.length,
        alreadyHad: results.alreadyHad.length,
        failed: results.failed.length,
        details: results
      }, null, 2)
    }]
  };
}
