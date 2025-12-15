import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  Client,
  REST,
  Routes,
  PermissionFlagsBits,
  ChannelType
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
    if (!interaction.isChatInputCommand()) return;

    info(`Received slash command: /${interaction.commandName} from ${interaction.user.tag}`);
    await handleSlashCommand(interaction);
  });

  info('Slash command interaction handler registered');
}
