import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { info, error } from '../logger.js';
import { formatErrorResponse } from '../errors.js';
import { GuildMember } from 'discord.js';
import { discordIdSchema, reasonSchema } from '../schemas.js';

// [S2] Schemas with Discord ID validation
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
  durationMinutes: z.number().min(1).max(40320), // Max 28 days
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
  channelId: discordIdSchema.optional() // Optional channel to send warning message
});

/**
 * Kick a member from a guild
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function kickMemberHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, reason } = kickSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);

    if (!member.kickable) {
      return {
        content: [{
          type: 'text',
          text: `Cannot kick member ${member.user.tag}: Missing permissions or member has higher role`
        }],
        isError: true
      };
    }

    await member.kick(reason || 'No reason provided');
    info(`Kicked member ${member.user.tag} from ${guild.name}`, {
      guildId,
      userId,
      reason
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'kick',
          userId,
          userTag: member.user.tag,
          guildId,
          guildName: guild.name,
          reason: reason || 'No reason provided'
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Ban a user from a guild
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function banUserHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, reason, deleteMessageDays } = banSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);

    // Try to get member info if they're in the guild
    let userTag = userId;
    try {
      const member = await guild.members.fetch(userId);
      if (!member.bannable) {
        return {
          content: [{
            type: 'text',
            text: `Cannot ban member ${member.user.tag}: Missing permissions or member has higher role`
          }],
          isError: true
        };
      }
      userTag = member.user.tag;
    } catch {
      // User might not be in the guild, but we can still ban by ID
      const user = await client.users.fetch(userId);
      userTag = user.tag;
    }

    await guild.members.ban(userId, {
      reason: reason || 'No reason provided',
      deleteMessageSeconds: deleteMessageDays ? deleteMessageDays * 24 * 60 * 60 : undefined
    });

    info(`Banned user ${userTag} from ${guild.name}`, {
      guildId,
      userId,
      reason,
      deleteMessageDays
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'ban',
          userId,
          userTag,
          guildId,
          guildName: guild.name,
          reason: reason || 'No reason provided',
          deleteMessageDays: deleteMessageDays || 0
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Unban a user from a guild
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function unbanUserHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, reason } = unbanSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);

    // Get user info
    let userTag = userId;
    try {
      const user = await client.users.fetch(userId);
      userTag = user.tag;
    } catch {
      // Continue with just the ID
    }

    await guild.members.unban(userId, reason || 'No reason provided');

    info(`Unbanned user ${userTag} from ${guild.name}`, {
      guildId,
      userId,
      reason
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'unban',
          userId,
          userTag,
          guildId,
          guildName: guild.name,
          reason: reason || 'No reason provided'
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Timeout (mute) a member
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function timeoutMemberHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, durationMinutes, reason } = timeoutSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);

    if (!member.moderatable) {
      return {
        content: [{
          type: 'text',
          text: `Cannot timeout member ${member.user.tag}: Missing permissions or member has higher role`
        }],
        isError: true
      };
    }

    const timeoutUntil = new Date(Date.now() + durationMinutes * 60 * 1000);
    await member.timeout(durationMinutes * 60 * 1000, reason || 'No reason provided');

    info(`Timed out member ${member.user.tag} in ${guild.name}`, {
      guildId,
      userId,
      durationMinutes,
      reason
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'timeout',
          userId,
          userTag: member.user.tag,
          guildId,
          guildName: guild.name,
          durationMinutes,
          timeoutUntil: timeoutUntil.toISOString(),
          reason: reason || 'No reason provided'
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Remove timeout from a member
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function removeTimeoutHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, reason } = removeTimeoutSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);

    if (!member.moderatable) {
      return {
        content: [{
          type: 'text',
          text: `Cannot remove timeout from ${member.user.tag}: Missing permissions or member has higher role`
        }],
        isError: true
      };
    }

    await member.timeout(null, reason || 'Timeout removed');

    info(`Removed timeout from ${member.user.tag} in ${guild.name}`, {
      guildId,
      userId,
      reason
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'remove_timeout',
          userId,
          userTag: member.user.tag,
          guildId,
          guildName: guild.name,
          reason: reason || 'Timeout removed'
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * List banned users in a guild
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function listBansHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, limit } = getBansSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);
    const bans = await guild.bans.fetch({ limit: limit || 100 });

    const banList = bans.map((ban) => ({
      userId: ban.user.id,
      userTag: ban.user.tag,
      reason: ban.reason || 'No reason provided'
    }));

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          guildId,
          guildName: guild.name,
          totalBans: banList.length,
          bans: banList
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Send a warning to a user (logs warning and optionally sends DM/channel message)
 * [H3] Improvement: Wrapped with try-catch and formatErrorResponse
 */
export async function warnUserHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, userId, reason, channelId } = warnSchema.parse(args);
    const { client } = ctx;

    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);

    // Try to DM the user
    let dmSent = false;
    try {
      await member.user.send({
        embeds: [{
          title: `⚠️ Warning from ${guild.name}`,
          description: reason,
          color: 0xFFAA00,
          timestamp: new Date().toISOString(),
          footer: { text: 'This is an official warning from server moderators' }
        }]
      });
      dmSent = true;
    } catch {
      // User has DMs disabled or blocked the bot
    }

    // Optionally post in a channel (e.g., mod-log)
    let channelMessageSent = false;
    if (channelId) {
      try {
        const channel = await guild.channels.fetch(channelId);
        if (channel?.isTextBased()) {
          await channel.send({
            embeds: [{
              title: '⚠️ User Warning',
              fields: [
                { name: 'User', value: `<@${userId}> (${member.user.tag})`, inline: true },
                { name: 'Warned By', value: 'MCP Bot', inline: true },
                { name: 'Reason', value: reason }
              ],
              color: 0xFFAA00,
              timestamp: new Date().toISOString()
            }]
          });
          channelMessageSent = true;
        }
      } catch (err) {
        error(`Failed to send warning to channel: ${err}`);
      }
    }

    info(`Warned user ${member.user.tag} in ${guild.name}`, {
      guildId,
      userId,
      reason,
      dmSent,
      channelMessageSent
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'warn',
          userId,
          userTag: member.user.tag,
          guildId,
          guildName: guild.name,
          reason,
          dmSent,
          channelMessageSent
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}
