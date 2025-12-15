import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction,
  Client,
  REST,
  Routes,
  PermissionFlagsBits,
  ChannelType,
  GuildMember,
  Role
} from "discord.js";
import { info, error } from './logger.js';

// Define slash commands
export const slashCommands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check if the bot is responsive')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Get information about this server')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('channels')
    .setDescription('List all channels in this server')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('categories')
    .setDescription('List all categories in this server')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('move')
    .setDescription('Move a channel to a category')
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('The channel to move')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('category')
        .setDescription('The category to move the channel to')
        .addChannelTypes(ChannelType.GuildCategory)
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('createchannel')
    .setDescription('Create a new text channel')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Name of the new channel')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('category')
        .setDescription('Category to create the channel in')
        .addChannelTypes(ChannelType.GuildCategory)
        .setRequired(false))
    .addStringOption(option =>
      option.setName('topic')
        .setDescription('Topic for the channel')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('createcategory')
    .setDescription('Create a new category')
    .addStringOption(option =>
      option.setName('name')
        .setDescription('Name of the new category')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands')
    .toJSON(),

  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check bot status and uptime')
    .toJSON(),

  // Moderation commands with autocomplete
  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to kick')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the kick')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to ban')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the ban')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('delete_days')
        .setDescription('Days of messages to delete (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to timeout')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('minutes')
        .setDescription('Timeout duration in minutes')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(40320)) // Max 28 days
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the timeout')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .toJSON(),

  new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Send a warning to a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to warn')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the warning')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .toJSON(),

  // Role management with autocomplete
  new SlashCommandBuilder()
    .setName('role')
    .setDescription('Manage user roles')
    .addSubcommand(subcommand =>
      subcommand.setName('add')
        .setDescription('Add a role to a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to add the role to')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('The role to add')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('remove')
        .setDescription('Remove a role from a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to remove the role from')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('The role to remove')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('list')
        .setDescription('List roles for a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to list roles for')
            .setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .toJSON(),

  // Search with autocomplete
  new SlashCommandBuilder()
    .setName('search')
    .setDescription('Search for messages in the server')
    .addStringOption(option =>
      option.setName('query')
        .setDescription('Search query')
        .setRequired(true)
        .setAutocomplete(true))
    .addUserOption(option =>
      option.setName('from')
        .setDescription('Filter by author')
        .setRequired(false))
    .addChannelOption(option =>
      option.setName('in')
        .setDescription('Filter by channel')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Maximum results (1-25)')
        .setMinValue(1)
        .setMaxValue(25)
        .setRequired(false))
    .toJSON(),

  // Voice commands
  new SlashCommandBuilder()
    .setName('voice')
    .setDescription('Voice channel management')
    .addSubcommand(subcommand =>
      subcommand.setName('move')
        .setDescription('Move a user to another voice channel')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to move')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Target voice channel')
            .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('disconnect')
        .setDescription('Disconnect a user from voice')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to disconnect')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('mute')
        .setDescription('Server mute a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to mute')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('unmute')
        .setDescription('Server unmute a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to unmute')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand.setName('info')
        .setDescription('Get voice channel info'))
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .toJSON()
];

// Handle slash command interactions
export async function handleSlashCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const { commandName, guild, client } = interaction;

  try {
    switch (commandName) {
      case 'ping':
        const latency = Date.now() - interaction.createdTimestamp;
        await interaction.reply(`Pong! Latency: ${latency}ms | WebSocket: ${client.ws.ping}ms`);
        break;

      case 'serverinfo':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const memberCount = guild.memberCount;
        const channelCount = guild.channels.cache.size;
        const roleCount = guild.roles.cache.size;
        const categoryCount = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;

        await interaction.reply({
          embeds: [{
            title: guild.name,
            thumbnail: { url: guild.iconURL() || '' },
            fields: [
              { name: 'Members', value: `${memberCount}`, inline: true },
              { name: 'Channels', value: `${channelCount}`, inline: true },
              { name: 'Categories', value: `${categoryCount}`, inline: true },
              { name: 'Roles', value: `${roleCount}`, inline: true },
              { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
              { name: 'Server ID', value: guild.id, inline: true }
            ],
            color: 0x5865F2
          }]
        });
        break;

      case 'channels':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const textChannels = guild.channels.cache
          .filter(c => c.type === ChannelType.GuildText)
          .map(c => `<#${c.id}>`)
          .slice(0, 25);

        await interaction.reply({
          embeds: [{
            title: 'Text Channels',
            description: textChannels.join('\n') || 'No text channels found',
            footer: { text: `Showing ${textChannels.length} channels` },
            color: 0x5865F2
          }],
          ephemeral: true
        });
        break;

      case 'categories':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const categories = guild.channels.cache
          .filter(c => c.type === ChannelType.GuildCategory)
          .map(c => `**${c.name}** (${c.id})`)
          .slice(0, 25);

        await interaction.reply({
          embeds: [{
            title: 'Categories',
            description: categories.join('\n') || 'No categories found',
            footer: { text: `Showing ${categories.length} categories` },
            color: 0x5865F2
          }],
          ephemeral: true
        });
        break;

      case 'move':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const channelToMove = interaction.options.getChannel('channel', true);
        const targetCategory = interaction.options.getChannel('category', true);

        try {
          const channel = await guild.channels.fetch(channelToMove.id);
          if (!channel || !('setParent' in channel)) {
            await interaction.reply({ content: 'Invalid channel type.', ephemeral: true });
            return;
          }

          await channel.setParent(targetCategory.id, { lockPermissions: false });
          await interaction.reply(`Successfully moved <#${channelToMove.id}> to **${targetCategory.name}**`);
        } catch (err) {
          error(`Failed to move channel: ${err}`);
          await interaction.reply({ content: `Failed to move channel: ${err}`, ephemeral: true });
        }
        break;

      case 'createchannel':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const channelName = interaction.options.getString('name', true);
        const parentCategory = interaction.options.getChannel('category');
        const topic = interaction.options.getString('topic');

        try {
          const newChannel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: parentCategory?.id,
            topic: topic || undefined
          });
          await interaction.reply(`Successfully created <#${newChannel.id}>`);
        } catch (err) {
          error(`Failed to create channel: ${err}`);
          await interaction.reply({ content: `Failed to create channel: ${err}`, ephemeral: true });
        }
        break;

      case 'createcategory':
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const categoryName = interaction.options.getString('name', true);

        try {
          const newCategory = await guild.channels.create({
            name: categoryName,
            type: ChannelType.GuildCategory
          });
          await interaction.reply(`Successfully created category **${newCategory.name}** (${newCategory.id})`);
        } catch (err) {
          error(`Failed to create category: ${err}`);
          await interaction.reply({ content: `Failed to create category: ${err}`, ephemeral: true });
        }
        break;

      case 'help':
        await interaction.reply({
          embeds: [{
            title: 'Available Commands',
            description: 'MCP Discord Bot Commands',
            fields: [
              { name: '/ping', value: 'Check if the bot is responsive', inline: true },
              { name: '/status', value: 'Bot status and uptime', inline: true },
              { name: '/serverinfo', value: 'Get server information', inline: true },
              { name: '/channels', value: 'List all text channels', inline: true },
              { name: '/categories', value: 'List all categories', inline: true },
              { name: '/move', value: 'Move a channel to a category', inline: true },
              { name: '/createchannel', value: 'Create a new text channel', inline: true },
              { name: '/createcategory', value: 'Create a new category', inline: true },
              { name: '/help', value: 'Show this help message', inline: true }
            ],
            color: 0x5865F2
          }],
          ephemeral: true
        });
        break;

      case 'status': {
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);
        const uptimeStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;

        const memUsage = process.memoryUsage();
        const memMB = (memUsage.heapUsed / 1024 / 1024).toFixed(2);

        const guildCount = client.guilds.cache.size;
        const totalChannels = client.channels.cache.size;

        await interaction.reply({
          embeds: [{
            title: '🤖 Bot Status',
            fields: [
              { name: 'Status', value: '🟢 Online', inline: true },
              { name: 'Uptime', value: uptimeStr, inline: true },
              { name: 'Latency', value: `${client.ws.ping}ms`, inline: true },
              { name: 'Memory', value: `${memMB} MB`, inline: true },
              { name: 'Servers', value: `${guildCount}`, inline: true },
              { name: 'Channels', value: `${totalChannels}`, inline: true },
              { name: 'Node.js', value: process.version, inline: true },
              { name: 'Discord.js', value: 'v14', inline: true }
            ],
            color: 0x00FF00,
            timestamp: new Date().toISOString()
          }]
        });
        break;
      }

      // Moderation commands
      case 'kick': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const userToKick = interaction.options.getUser('user', true);
        const kickReason = interaction.options.getString('reason') || 'No reason provided';

        try {
          const member = await guild.members.fetch(userToKick.id);
          if (!member.kickable) {
            await interaction.reply({ content: `Cannot kick ${userToKick.tag}: Missing permissions or user has higher role.`, ephemeral: true });
            return;
          }
          await member.kick(kickReason);
          await interaction.reply({
            embeds: [{
              title: '👢 Member Kicked',
              fields: [
                { name: 'User', value: `${userToKick.tag} (${userToKick.id})`, inline: true },
                { name: 'Reason', value: kickReason, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true }
              ],
              color: 0xFFA500,
              timestamp: new Date().toISOString()
            }]
          });
        } catch (err) {
          error(`Failed to kick user: ${err}`);
          await interaction.reply({ content: `Failed to kick user: ${err}`, ephemeral: true });
        }
        break;
      }

      case 'ban': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const userToBan = interaction.options.getUser('user', true);
        const banReason = interaction.options.getString('reason') || 'No reason provided';
        const deleteDays = interaction.options.getInteger('delete_days') || 0;

        try {
          await guild.members.ban(userToBan.id, {
            reason: banReason,
            deleteMessageSeconds: deleteDays * 24 * 60 * 60
          });
          await interaction.reply({
            embeds: [{
              title: '🔨 User Banned',
              fields: [
                { name: 'User', value: `${userToBan.tag} (${userToBan.id})`, inline: true },
                { name: 'Reason', value: banReason, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true },
                { name: 'Messages Deleted', value: `${deleteDays} days`, inline: true }
              ],
              color: 0xFF0000,
              timestamp: new Date().toISOString()
            }]
          });
        } catch (err) {
          error(`Failed to ban user: ${err}`);
          await interaction.reply({ content: `Failed to ban user: ${err}`, ephemeral: true });
        }
        break;
      }

      case 'timeout': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const userToTimeout = interaction.options.getUser('user', true);
        const timeoutMinutes = interaction.options.getInteger('minutes', true);
        const timeoutReason = interaction.options.getString('reason') || 'No reason provided';

        try {
          const member = await guild.members.fetch(userToTimeout.id);
          if (!member.moderatable) {
            await interaction.reply({ content: `Cannot timeout ${userToTimeout.tag}: Missing permissions or user has higher role.`, ephemeral: true });
            return;
          }
          await member.timeout(timeoutMinutes * 60 * 1000, timeoutReason);
          await interaction.reply({
            embeds: [{
              title: '⏰ Member Timed Out',
              fields: [
                { name: 'User', value: `${userToTimeout.tag} (${userToTimeout.id})`, inline: true },
                { name: 'Duration', value: `${timeoutMinutes} minutes`, inline: true },
                { name: 'Reason', value: timeoutReason, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true }
              ],
              color: 0xFFAA00,
              timestamp: new Date().toISOString()
            }]
          });
        } catch (err) {
          error(`Failed to timeout user: ${err}`);
          await interaction.reply({ content: `Failed to timeout user: ${err}`, ephemeral: true });
        }
        break;
      }

      case 'warn': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const userToWarn = interaction.options.getUser('user', true);
        const warnReason = interaction.options.getString('reason', true);

        try {
          // Try to DM the user
          let dmSent = false;
          try {
            await userToWarn.send({
              embeds: [{
                title: `⚠️ Warning from ${guild.name}`,
                description: warnReason,
                color: 0xFFAA00,
                timestamp: new Date().toISOString(),
                footer: { text: 'This is an official warning from server moderators' }
              }]
            });
            dmSent = true;
          } catch {
            // User has DMs disabled
          }

          await interaction.reply({
            embeds: [{
              title: '⚠️ User Warned',
              fields: [
                { name: 'User', value: `${userToWarn.tag} (${userToWarn.id})`, inline: true },
                { name: 'Reason', value: warnReason, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true },
                { name: 'DM Sent', value: dmSent ? 'Yes' : 'No (DMs disabled)', inline: true }
              ],
              color: 0xFFAA00,
              timestamp: new Date().toISOString()
            }]
          });
        } catch (err) {
          error(`Failed to warn user: ${err}`);
          await interaction.reply({ content: `Failed to warn user: ${err}`, ephemeral: true });
        }
        break;
      }

      // Role management
      case 'role': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const subcommand = interaction.options.getSubcommand();
        const targetUser = interaction.options.getUser('user', true);

        try {
          const member = await guild.members.fetch(targetUser.id);

          switch (subcommand) {
            case 'add': {
              const roleToAdd = interaction.options.getRole('role', true);
              await member.roles.add(roleToAdd.id);
              await interaction.reply({
                embeds: [{
                  title: '➕ Role Added',
                  description: `Added **${roleToAdd.name}** to ${targetUser.tag}`,
                  color: 0x00FF00,
                  timestamp: new Date().toISOString()
                }]
              });
              break;
            }
            case 'remove': {
              const roleToRemove = interaction.options.getRole('role', true);
              await member.roles.remove(roleToRemove.id);
              await interaction.reply({
                embeds: [{
                  title: '➖ Role Removed',
                  description: `Removed **${roleToRemove.name}** from ${targetUser.tag}`,
                  color: 0xFF6600,
                  timestamp: new Date().toISOString()
                }]
              });
              break;
            }
            case 'list': {
              const roles = member.roles.cache
                .filter(r => r.id !== guild.id) // Exclude @everyone
                .sort((a, b) => b.position - a.position)
                .map(r => `<@&${r.id}>`)
                .slice(0, 25);

              await interaction.reply({
                embeds: [{
                  title: `Roles for ${targetUser.tag}`,
                  description: roles.length > 0 ? roles.join('\n') : 'No roles',
                  color: 0x5865F2,
                  footer: { text: `${member.roles.cache.size - 1} roles` }
                }],
                ephemeral: true
              });
              break;
            }
          }
        } catch (err) {
          error(`Failed to manage roles: ${err}`);
          await interaction.reply({ content: `Failed to manage roles: ${err}`, ephemeral: true });
        }
        break;
      }

      // Voice management
      case 'voice': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }
        const voiceSubcommand = interaction.options.getSubcommand();

        try {
          switch (voiceSubcommand) {
            case 'move': {
              const userToMove = interaction.options.getUser('user', true);
              const targetChannel = interaction.options.getChannel('channel', true);
              const member = await guild.members.fetch(userToMove.id);

              if (!member.voice.channel) {
                await interaction.reply({ content: `${userToMove.tag} is not in a voice channel.`, ephemeral: true });
                return;
              }

              await member.voice.setChannel(targetChannel.id);
              await interaction.reply(`Moved ${userToMove.tag} to **${targetChannel.name}**`);
              break;
            }
            case 'disconnect': {
              const userToDisconnect = interaction.options.getUser('user', true);
              const member = await guild.members.fetch(userToDisconnect.id);

              if (!member.voice.channel) {
                await interaction.reply({ content: `${userToDisconnect.tag} is not in a voice channel.`, ephemeral: true });
                return;
              }

              await member.voice.disconnect();
              await interaction.reply(`Disconnected ${userToDisconnect.tag} from voice`);
              break;
            }
            case 'mute': {
              const userToMute = interaction.options.getUser('user', true);
              const member = await guild.members.fetch(userToMute.id);

              if (!member.voice.channel) {
                await interaction.reply({ content: `${userToMute.tag} is not in a voice channel.`, ephemeral: true });
                return;
              }

              await member.voice.setMute(true);
              await interaction.reply(`Server muted ${userToMute.tag}`);
              break;
            }
            case 'unmute': {
              const userToUnmute = interaction.options.getUser('user', true);
              const member = await guild.members.fetch(userToUnmute.id);

              if (!member.voice.channel) {
                await interaction.reply({ content: `${userToUnmute.tag} is not in a voice channel.`, ephemeral: true });
                return;
              }

              await member.voice.setMute(false);
              await interaction.reply(`Server unmuted ${userToUnmute.tag}`);
              break;
            }
            case 'info': {
              const voiceChannels = guild.channels.cache.filter(
                c => c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildStageVoice
              );

              const channelInfo = voiceChannels.map(c => {
                const vc = c as any;
                const members = vc.members?.map((m: GuildMember) => m.user.tag).join(', ') || 'Empty';
                return `**${c.name}** (${vc.members?.size || 0}/${vc.userLimit || '∞'}): ${members}`;
              });

              await interaction.reply({
                embeds: [{
                  title: '🔊 Voice Channel Status',
                  description: channelInfo.join('\n\n') || 'No voice channels',
                  color: 0x5865F2,
                  timestamp: new Date().toISOString()
                }],
                ephemeral: true
              });
              break;
            }
          }
        } catch (err) {
          error(`Failed voice operation: ${err}`);
          await interaction.reply({ content: `Failed: ${err}`, ephemeral: true });
        }
        break;
      }

      // Search command
      case 'search': {
        if (!guild) {
          await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
          return;
        }

        await interaction.deferReply({ ephemeral: true });

        const query = interaction.options.getString('query', true);
        const fromUser = interaction.options.getUser('from');
        const inChannel = interaction.options.getChannel('in');
        const limit = interaction.options.getInteger('limit') || 10;

        // Note: Discord.js doesn't have built-in message search
        // This searches recent messages in channels the bot can access
        try {
          const results: Array<{ content: string; author: string; channel: string; url: string }> = [];
          const channels = inChannel
            ? [await guild.channels.fetch(inChannel.id)]
            : guild.channels.cache.filter(c => c.type === ChannelType.GuildText).values();

          for (const channel of channels) {
            if (!channel?.isTextBased() || results.length >= limit) break;

            try {
              const messages = await (channel as any).messages.fetch({ limit: 100 });
              for (const msg of messages.values()) {
                if (results.length >= limit) break;
                if (fromUser && msg.author.id !== fromUser.id) continue;
                if (!msg.content.toLowerCase().includes(query.toLowerCase())) continue;

                results.push({
                  content: msg.content.slice(0, 100) + (msg.content.length > 100 ? '...' : ''),
                  author: msg.author.tag,
                  channel: (channel as any).name,
                  url: msg.url
                });
              }
            } catch {
              // Skip channels we can't read
            }
          }

          if (results.length === 0) {
            await interaction.editReply('No messages found matching your search.');
            return;
          }

          const resultText = results.map((r, i) =>
            `**${i + 1}.** [${r.channel}](${r.url}) by ${r.author}\n${r.content}`
          ).join('\n\n');

          await interaction.editReply({
            embeds: [{
              title: `🔍 Search Results for "${query}"`,
              description: resultText.slice(0, 4000),
              footer: { text: `Found ${results.length} results` },
              color: 0x5865F2
            }]
          });
        } catch (err) {
          error(`Search failed: ${err}`);
          await interaction.editReply(`Search failed: ${err}`);
        }
        break;
      }

      default:
        await interaction.reply({ content: 'Unknown command.', ephemeral: true });
    }
  } catch (err) {
    error(`Error handling slash command ${commandName}: ${err}`);
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: 'An error occurred while executing this command.', ephemeral: true });
    } else {
      await interaction.reply({ content: 'An error occurred while executing this command.', ephemeral: true });
    }
  }
}

// Handle autocomplete interactions
export async function handleAutocomplete(interaction: AutocompleteInteraction): Promise<void> {
  const { commandName, guild } = interaction;
  const focusedOption = interaction.options.getFocused(true);

  try {
    switch (commandName) {
      case 'search': {
        if (focusedOption.name === 'query') {
          // Provide search history or common terms as suggestions
          const recentSearches = [
            'announcement',
            'welcome',
            'rules',
            'help',
            'question'
          ];

          const filtered = recentSearches
            .filter(term => term.toLowerCase().includes(focusedOption.value.toLowerCase()))
            .slice(0, 10);

          await interaction.respond(
            filtered.map(term => ({ name: term, value: term }))
          );
        }
        break;
      }

      default:
        await interaction.respond([]);
    }
  } catch (err) {
    error(`Error handling autocomplete for ${commandName}: ${err}`);
    await interaction.respond([]);
  }
}

// Deploy slash commands to Discord
export async function deploySlashCommands(token: string, clientId: string, guildId?: string): Promise<void> {
  const rest = new REST().setToken(token);

  try {
    info(`Started refreshing ${slashCommands.length} application (/) commands.`);

    if (guildId) {
      // Deploy to specific guild (instant, good for testing)
      const data = await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: slashCommands }
      );
      info(`Successfully reloaded ${(data as any[]).length} guild commands.`);
    } else {
      // Deploy globally (takes up to 1 hour to propagate)
      const data = await rest.put(
        Routes.applicationCommands(clientId),
        { body: slashCommands }
      );
      info(`Successfully reloaded ${(data as any[]).length} global commands.`);
    }
  } catch (err) {
    error(`Failed to deploy slash commands: ${err}`);
    throw err;
  }
}

// Setup interaction handler on client
export function setupInteractionHandler(client: Client): void {
  client.on('interactionCreate', async (interaction) => {
    // Handle autocomplete interactions
    if (interaction.isAutocomplete()) {
      info(`Received autocomplete: /${interaction.commandName} from ${interaction.user.tag}`);
      await handleAutocomplete(interaction);
      return;
    }

    // Handle slash command interactions
    if (interaction.isChatInputCommand()) {
      info(`Received slash command: /${interaction.commandName} from ${interaction.user.tag}`);
      await handleSlashCommand(interaction);
      return;
    }
  });

  info('Slash command and autocomplete interaction handler registered');
}
