import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { info, error } from '../logger.js';
import { ChannelType, GuildMember, VoiceChannel, StageChannel, PermissionFlagsBits } from 'discord.js';

// Schemas for validation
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
  channelId: z.string().nullable(), // null to disconnect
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
  channelId: z.string().optional() // If provided, get members in specific channel
});

const disconnectMembersSchema = z.object({
  guildId: z.string(),
  channelId: z.string(),
  reason: z.string().optional()
});

/**
 * Create a voice channel in a guild
 */
export async function createVoiceChannelHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, name, categoryId, userLimit, bitrate, reason } = createVoiceChannelSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);

  const channel = await guild.channels.create({
    name,
    type: ChannelType.GuildVoice,
    parent: categoryId,
    userLimit: userLimit || 0, // 0 = unlimited
    bitrate: bitrate || 64000, // Default 64kbps
    reason: reason || 'Created via MCP'
  });

  info(`Created voice channel ${channel.name} in ${guild.name}`, {
    guildId,
    channelId: channel.id,
    name,
    userLimit,
    bitrate
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        channelId: channel.id,
        name: channel.name,
        guildId,
        guildName: guild.name,
        categoryId: channel.parentId,
        userLimit: channel.userLimit,
        bitrate: channel.bitrate
      }, null, 2)
    }]
  };
}

/**
 * Edit a voice channel's settings
 */
export async function editVoiceChannelHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { channelId, name, userLimit, bitrate, categoryId, reason } = editVoiceChannelSchema.parse(args);
  const { client } = ctx;

  const channel = await client.channels.fetch(channelId);

  if (!channel || (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice)) {
    return {
      content: [{
        type: 'text',
        text: `Channel ${channelId} is not a voice channel`
      }],
      isError: true
    };
  }

  const voiceChannel = channel as VoiceChannel | StageChannel;
  const updates: Record<string, unknown> = {};

  if (name !== undefined) updates.name = name;
  if (userLimit !== undefined) updates.userLimit = userLimit;
  if (bitrate !== undefined) updates.bitrate = bitrate;
  if (categoryId !== undefined) updates.parent = categoryId;

  await voiceChannel.edit({ ...updates, reason: reason || 'Edited via MCP' });

  info(`Edited voice channel ${voiceChannel.name}`, {
    channelId,
    updates
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        channelId: voiceChannel.id,
        name: voiceChannel.name,
        userLimit: voiceChannel.userLimit,
        bitrate: voiceChannel.bitrate,
        categoryId: voiceChannel.parentId
      }, null, 2)
    }]
  };
}

/**
 * Move a member to a different voice channel (or disconnect)
 */
export async function moveMemberHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, userId, channelId, reason } = moveMemberSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);

  if (!member.voice.channel) {
    return {
      content: [{
        type: 'text',
        text: `Member ${member.user.tag} is not in a voice channel`
      }],
      isError: true
    };
  }

  const previousChannel = member.voice.channel;

  if (channelId === null) {
    // Disconnect the member
    await member.voice.disconnect(reason || 'Disconnected via MCP');

    info(`Disconnected ${member.user.tag} from voice in ${guild.name}`, {
      guildId,
      userId,
      previousChannelId: previousChannel.id
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          action: 'disconnect',
          userId,
          userTag: member.user.tag,
          previousChannel: {
            id: previousChannel.id,
            name: previousChannel.name
          }
        }, null, 2)
      }]
    };
  }

  // Move to a specific channel
  await member.voice.setChannel(channelId, reason || 'Moved via MCP');

  const newChannel = await client.channels.fetch(channelId);

  info(`Moved ${member.user.tag} to ${(newChannel as VoiceChannel).name}`, {
    guildId,
    userId,
    fromChannelId: previousChannel.id,
    toChannelId: channelId
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        action: 'move',
        userId,
        userTag: member.user.tag,
        previousChannel: {
          id: previousChannel.id,
          name: previousChannel.name
        },
        newChannel: {
          id: channelId,
          name: (newChannel as VoiceChannel)?.name || 'Unknown'
        }
      }, null, 2)
    }]
  };
}

/**
 * Set a member's voice state (mute/deafen)
 */
export async function setMemberVoiceStateHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, userId, mute, deaf, reason } = setMemberVoiceStateSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const member = await guild.members.fetch(userId);

  if (!member.voice.channel) {
    return {
      content: [{
        type: 'text',
        text: `Member ${member.user.tag} is not in a voice channel`
      }],
      isError: true
    };
  }

  const updates: string[] = [];

  if (mute !== undefined) {
    await member.voice.setMute(mute, reason || 'Voice state changed via MCP');
    updates.push(mute ? 'muted' : 'unmuted');
  }

  if (deaf !== undefined) {
    await member.voice.setDeaf(deaf, reason || 'Voice state changed via MCP');
    updates.push(deaf ? 'deafened' : 'undeafened');
  }

  info(`Set voice state for ${member.user.tag}: ${updates.join(', ')}`, {
    guildId,
    userId,
    mute,
    deaf
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        userId,
        userTag: member.user.tag,
        channelId: member.voice.channelId,
        channelName: member.voice.channel?.name,
        voiceState: {
          muted: member.voice.mute,
          deafened: member.voice.deaf,
          selfMuted: member.voice.selfMute,
          selfDeafened: member.voice.selfDeaf,
          streaming: member.voice.streaming,
          video: member.voice.selfVideo
        },
        changes: updates
      }, null, 2)
    }]
  };
}

/**
 * Get voice state for a guild or specific channel
 */
export async function getVoiceStateHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, channelId } = getVoiceStateSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);

  // Get all voice channels and their members
  const voiceChannels = guild.channels.cache.filter(
    c => c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildStageVoice
  );

  if (channelId) {
    // Get state for specific channel
    const channel = await client.channels.fetch(channelId);
    if (!channel || (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice)) {
      return {
        content: [{
          type: 'text',
          text: `Channel ${channelId} is not a voice channel`
        }],
        isError: true
      };
    }

    const voiceChannel = channel as VoiceChannel | StageChannel;
    const members = voiceChannel.members.map((m: GuildMember) => ({
      userId: m.id,
      userTag: m.user.tag,
      muted: m.voice.mute,
      deafened: m.voice.deaf,
      selfMuted: m.voice.selfMute,
      selfDeafened: m.voice.selfDeaf,
      streaming: m.voice.streaming,
      video: m.voice.selfVideo
    }));

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          guildId,
          guildName: guild.name,
          channel: {
            id: voiceChannel.id,
            name: voiceChannel.name,
            type: voiceChannel.type === ChannelType.GuildStageVoice ? 'stage' : 'voice',
            userLimit: voiceChannel.userLimit,
            bitrate: voiceChannel.bitrate,
            memberCount: members.length
          },
          members
        }, null, 2)
      }]
    };
  }

  // Get all voice states
  const voiceStates = voiceChannels.map(channel => {
    const vc = channel as VoiceChannel | StageChannel;
    return {
      channelId: vc.id,
      channelName: vc.name,
      type: vc.type === ChannelType.GuildStageVoice ? 'stage' : 'voice',
      userLimit: vc.userLimit,
      bitrate: vc.bitrate,
      memberCount: vc.members.size,
      members: vc.members.map((m: GuildMember) => ({
        userId: m.id,
        userTag: m.user.tag,
        muted: m.voice.mute,
        deafened: m.voice.deaf
      }))
    };
  });

  const totalMembers = voiceStates.reduce((sum, vs) => sum + vs.memberCount, 0);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        guildId,
        guildName: guild.name,
        totalVoiceChannels: voiceChannels.size,
        totalMembersInVoice: totalMembers,
        channels: voiceStates
      }, null, 2)
    }]
  };
}

/**
 * Disconnect all members from a voice channel
 */
export async function disconnectAllHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, channelId, reason } = disconnectMembersSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);
  const channel = await client.channels.fetch(channelId);

  if (!channel || (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice)) {
    return {
      content: [{
        type: 'text',
        text: `Channel ${channelId} is not a voice channel`
      }],
      isError: true
    };
  }

  const voiceChannel = channel as VoiceChannel | StageChannel;
  const members = [...voiceChannel.members.values()];
  const disconnected: string[] = [];
  const failed: string[] = [];

  for (const member of members) {
    try {
      await member.voice.disconnect(reason || 'Bulk disconnect via MCP');
      disconnected.push(member.user.tag);
    } catch (err) {
      failed.push(member.user.tag);
      error(`Failed to disconnect ${member.user.tag}: ${err}`);
    }
  }

  info(`Disconnected ${disconnected.length} members from ${voiceChannel.name}`, {
    guildId,
    channelId,
    disconnectedCount: disconnected.length,
    failedCount: failed.length
  });

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        channelId,
        channelName: voiceChannel.name,
        guildId,
        guildName: guild.name,
        disconnectedCount: disconnected.length,
        disconnected,
        failedCount: failed.length,
        failed
      }, null, 2)
    }]
  };
}
