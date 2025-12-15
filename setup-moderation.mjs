import { Client, GatewayIntentBits, ChannelType, PermissionFlagsBits } from 'discord.js';

const GUILD_ID = '1375687159423696927';

async function setupModeration() {
  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    console.error('ERROR: DISCORD_TOKEN environment variable not set');
    process.exit(1);
  }

  const client = new Client({ 
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] 
  });

  client.once('ready', async () => {
    try {
      const guild = await client.guilds.fetch(GUILD_ID);
      console.log(`Connected to guild: ${guild.name}`);

      // Step 1: Create Mod Zone category
      console.log('\n[1/4] Creating 🛡️ Mod Zone category...');
      const category = await guild.channels.create({
        name: '🛡️ Mod Zone',
        type: ChannelType.GuildCategory,
        reason: 'Moderation infrastructure setup'
      });
      console.log(`✅ Category created: ${category.name} (ID: ${category.id})`);

      // Step 2: Create #mod-logs channel
      console.log('\n[2/4] Creating #mod-logs channel...');
      const modLogs = await guild.channels.create({
        name: 'mod-logs',
        type: ChannelType.GuildText,
        parent: category.id,
        topic: 'Automatic moderation logs and audit trail',
        reason: 'Moderation infrastructure setup'
      });
      console.log(`✅ mod-logs created (ID: ${modLogs.id})`);

      // Step 3: Create #mod-chat channel
      console.log('\n[3/4] Creating #mod-chat channel...');
      const modChat = await guild.channels.create({
        name: 'mod-chat',
        type: ChannelType.GuildText,
        parent: category.id,
        topic: 'Private discussion channel for moderators',
        reason: 'Moderation infrastructure setup'
      });
      console.log(`✅ mod-chat created (ID: ${modChat.id})`);

      // Step 4: Create Moderator role
      console.log('\n[4/4] Creating Moderator role...');
      const modRole = await guild.roles.create({
        name: 'Moderator',
        color: 0x22B14C, // Green
        hoist: true,
        mentionable: true,
        permissions: [
          PermissionFlagsBits.ManageMessages,
          PermissionFlagsBits.KickMembers,
          PermissionFlagsBits.BanMembers,
          PermissionFlagsBits.ModerateMembers,
          PermissionFlagsBits.ManageChannels,
          PermissionFlagsBits.ManageRoles,
          PermissionFlagsBits.ViewAuditLog,
          PermissionFlagsBits.ManageGuild
        ],
        reason: 'Moderation infrastructure setup'
      });
      console.log(`✅ Moderator role created (ID: ${modRole.id})`);

      // Summary
      console.log('\n════════════════════════════════════════════════════════');
      console.log('✅ MODERATION INFRASTRUCTURE SETUP COMPLETE');
      console.log('════════════════════════════════════════════════════════');
      console.log(`
Guild: ${guild.name} (${guild.id})
Category: 🛡️ Mod Zone (${category.id})
Channels:
  • mod-logs (${modLogs.id})
  • mod-chat (${modChat.id})
Role: Moderator (${modRole.id})

Setup Summary:
- Mod Zone category created for moderation infrastructure
- mod-logs channel: Logs all moderation actions (audit trail)
- mod-chat channel: Private discussion for moderators
- Moderator role with full moderation permissions
      `);

      client.destroy();
      process.exit(0);
    } catch (error) {
      console.error('Error during setup:', error);
      client.destroy();
      process.exit(1);
    }
  });

  client.login(token);
  
  // Add timeout safety
  setTimeout(() => {
    console.error('Connection timeout - Discord bot took too long to connect');
    client.destroy();
    process.exit(1);
  }, 30000);
}

setupModeration();
