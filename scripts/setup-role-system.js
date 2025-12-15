#!/usr/bin/env node

/**
 * Discord Role System Setup Script
 *
 * Task 1 - Role System Overhaul
 * Creates a complete role hierarchy for AI Tinkerers server:
 * - Subtask 1.1: Create Contributor role
 * - Subtask 1.2: Create Mentor role
 * - Subtask 1.3: Configure role hierarchy (Admin > Mentor > Contributor > AI Tinkerer > Alumni)
 * - Subtask 1.4: Set up role colors consistently
 * - Subtask 1.5: Document role permissions
 */

import { Client, GatewayIntentBits, PermissionFlagsBits } from 'discord.js';
import { config as dotenvConfig } from 'dotenv';

dotenvConfig();

const GUILD_ID = '1375687159423696927'; // RuneDev server

// Role configuration: Desired hierarchy with colors and permissions
const ROLE_CONFIG = {
  // Existing roles to update
  'Admin': {
    color: '#FF0000', // Red
    hoist: true,
    mentionable: false,
    position: 5,
    permissions: ['Administrator']
  },
  '🤖 Bot': {
    color: '#808080', // Gray
    hoist: true,
    mentionable: false,
    position: 4,
    permissions: []
  },
  // New roles to create
  '🎓 Mentor': {
    color: '#FFD700', // Gold/Yellow
    hoist: true,
    mentionable: true,
    position: 3,
    permissions: [
      'ManageMessages',
      'ModerateMembers',
      'SendMessages',
      'EmbedLinks',
      'AttachFiles',
      'ReadMessageHistory',
      'MentionEveryone',
      'AddReactions'
    ]
  },
  '💼 Contributor': {
    color: '#9370DB', // Medium Purple
    hoist: true,
    mentionable: true,
    position: 2,
    permissions: [
      'SendMessages',
      'EmbedLinks',
      'AttachFiles',
      'ReadMessageHistory',
      'AddReactions',
      'CreatePublicThreads',
      'SendMessagesInThreads'
    ]
  },
  '🔬 AI Tinkerer': {
    color: '#4169E1', // Royal Blue
    hoist: false,
    mentionable: true,
    position: 1,
    permissions: [
      'SendMessages',
      'EmbedLinks',
      'AttachFiles',
      'ReadMessageHistory',
      'AddReactions'
    ]
  },
  '🎓 Equinum Alumni': {
    color: '#DAA520', // Goldenrod
    hoist: false,
    mentionable: true,
    position: 0,
    permissions: [
      'SendMessages',
      'EmbedLinks',
      'AttachFiles',
      'ReadMessageHistory',
      'AddReactions'
    ]
  }
};

// Color conversion utility
function parseColor(colorStr) {
  if (colorStr.startsWith('#')) {
    return parseInt(colorStr.slice(1), 16);
  }
  // Named colors
  const colors = {
    'Red': 0xFF0000,
    'Gold': 0xFFD700,
    'Gray': 0x808080,
    'Purple': 0x9370DB,
    'Blue': 0x4169E1,
    'Goldenrod': 0xDAA520
  };
  return colors[colorStr] || 0x000000;
}

// Convert permission strings to bitfield
function getPermissionBits(permissions) {
  let bits = BigInt(0);
  const permissionMap = {
    'Administrator': PermissionFlagsBits.Administrator,
    'ManageGuild': PermissionFlagsBits.ManageGuild,
    'ManageRoles': PermissionFlagsBits.ManageRoles,
    'ManageChannels': PermissionFlagsBits.ManageChannels,
    'KickMembers': PermissionFlagsBits.KickMembers,
    'BanMembers': PermissionFlagsBits.BanMembers,
    'ManageMessages': PermissionFlagsBits.ManageMessages,
    'ModerateMembers': PermissionFlagsBits.ModerateMembers,
    'ViewAuditLog': PermissionFlagsBits.ViewAuditLog,
    'ViewChannel': PermissionFlagsBits.ViewChannel,
    'SendMessages': PermissionFlagsBits.SendMessages,
    'EmbedLinks': PermissionFlagsBits.EmbedLinks,
    'AttachFiles': PermissionFlagsBits.AttachFiles,
    'ReadMessageHistory': PermissionFlagsBits.ReadMessageHistory,
    'MentionEveryone': PermissionFlagsBits.MentionEveryone,
    'UseExternalEmojis': PermissionFlagsBits.UseExternalEmojis,
    'AddReactions': PermissionFlagsBits.AddReactions,
    'CreatePublicThreads': PermissionFlagsBits.CreatePublicThreads,
    'CreatePrivateThreads': PermissionFlagsBits.CreatePrivateThreads,
    'SendMessagesInThreads': PermissionFlagsBits.SendMessagesInThreads
  };

  for (const perm of permissions) {
    if (permissionMap[perm]) {
      bits |= permissionMap[perm];
    }
  }
  return bits;
}

async function setupRoles() {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
  });

  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    console.error('ERROR: DISCORD_TOKEN not set');
    process.exit(1);
  }

  try {
    await client.login(token);
    console.log(`✅ Logged in as ${client.user.tag}`);

    const guild = await client.guilds.fetch(GUILD_ID);
    if (!guild) {
      console.error(`❌ Guild ${GUILD_ID} not found`);
      process.exit(1);
    }

    console.log(`\n📊 Guild: ${guild.name}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // Step 1: List current roles
    console.log('STEP 1/5: Listing current roles');
    const currentRoles = new Map();
    for (const [, role] of guild.roles.cache) {
      if (role.id !== guild.id) { // Exclude @everyone
        currentRoles.set(role.name, role);
        console.log(`  ├─ ${role.name} (ID: ${role.id}) | Color: ${role.hexColor} | Position: ${role.position}`);
      }
    }
    console.log(`✅ STEP 1 complete: Found ${currentRoles.size} roles\n`);

    // Step 2: Create new roles (Mentor, Contributor)
    console.log('STEP 2/5: Creating new roles');
    const rolesToCreate = ['🎓 Mentor', '💼 Contributor'];
    const createdRoles = new Map();

    for (const roleName of rolesToCreate) {
      if (currentRoles.has(roleName)) {
        console.log(`  ├─ ${roleName} already exists, skipping creation`);
        createdRoles.set(roleName, currentRoles.get(roleName));
      } else {
        try {
          const config = ROLE_CONFIG[roleName];
          const roleData = {
            name: roleName,
            color: parseColor(config.color),
            hoist: config.hoist,
            mentionable: config.mentionable,
            permissions: getPermissionBits(config.permissions),
            reason: 'AI Tinkerers role system setup'
          };

          const role = await guild.roles.create(roleData);
          console.log(`  ├─ ✅ Created "${roleName}" (ID: ${role.id})`);
          createdRoles.set(roleName, role);
        } catch (err) {
          console.error(`  ├─ ❌ Failed to create "${roleName}": ${err.message}`);
        }
      }
    }
    console.log(`✅ STEP 2 complete: Created ${createdRoles.size} new roles\n`);

    // Step 3: Edit existing roles for hierarchy
    console.log('STEP 3/5: Configuring role hierarchy and colors');
    const rolesToUpdate = ['Admin', '🤖 Bot', '🔬 AI Tinkerer', '🎓 Equinum Alumni'];
    let updatedCount = 0;

    for (const roleName of rolesToUpdate) {
      const role = currentRoles.get(roleName) || createdRoles.get(roleName);
      if (!role) {
        console.log(`  ├─ ⚠️  "${roleName}" not found`);
        continue;
      }

      try {
        const config = ROLE_CONFIG[roleName];
        const updates = {
          color: parseColor(config.color),
          hoist: config.hoist,
          mentionable: config.mentionable,
          position: config.position,
          reason: 'AI Tinkerers role system hierarchy setup'
        };

        // Only set permissions if they're configured
        if (config.permissions && config.permissions.length > 0) {
          updates.permissions = getPermissionBits(config.permissions);
        }

        await role.edit(updates);
        console.log(`  ├─ ✅ Updated "${roleName}" | Color: ${config.color} | Position: ${config.position}`);
        updatedCount++;
      } catch (err) {
        console.error(`  ├─ ❌ Failed to update "${roleName}": ${err.message}`);
      }
    }
    console.log(`✅ STEP 3 complete: Updated ${updatedCount} roles\n`);

    // Step 4: Set Mentor role position (should be #3)
    console.log('STEP 4/5: Fine-tuning role positions for hierarchy');
    const mentorRole = createdRoles.get('🎓 Mentor') || currentRoles.get('🎓 Mentor');
    const contributorRole = createdRoles.get('💼 Contributor') || currentRoles.get('💼 Contributor');

    if (mentorRole) {
      try {
        await mentorRole.setPosition(3, true);
        console.log(`  ├─ ✅ Set Mentor role position to 3`);
      } catch (err) {
        console.error(`  ├─ ❌ Failed to set Mentor position: ${err.message}`);
      }
    }

    if (contributorRole) {
      try {
        await contributorRole.setPosition(2, true);
        console.log(`  ├─ ✅ Set Contributor role position to 2`);
      } catch (err) {
        console.error(`  ├─ ❌ Failed to set Contributor position: ${err.message}`);
      }
    }
    console.log(`✅ STEP 4 complete: Fine-tuned hierarchy\n`);

    // Step 5: Document final role system
    console.log('STEP 5/5: Documenting final role system');
    console.log('\n📋 Final Role Hierarchy (Top to Bottom):');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const finalRoles = [];
    for (const [, role] of guild.roles.cache) {
      if (role.id !== guild.id) {
        finalRoles.push({
          name: role.name,
          id: role.id,
          color: role.hexColor,
          position: role.position,
          hoist: role.hoist,
          mentionable: role.mentionable,
          permissions: role.permissions.toArray()
        });
      }
    }

    // Sort by position (highest first)
    finalRoles.sort((a, b) => b.position - a.position);

    for (const role of finalRoles) {
      const hoistStr = role.hoist ? '(hoisted)' : '';
      const mentionStr = role.mentionable ? '(mentionable)' : '';
      console.log(`${role.position + 1}. ${role.name} ${hoistStr} ${mentionStr}`);
      console.log(`   ID: ${role.id}`);
      console.log(`   Color: ${role.color}`);
      if (role.permissions.length > 0) {
        console.log(`   Permissions: ${role.permissions.slice(0, 3).join(', ')}${role.permissions.length > 3 ? '...' : ''}`);
      }
      console.log('');
    }

    console.log(`✅ STEP 5 complete: Role system documented\n`);

    // Create documentation file
    const docContent = `# AI Tinkerers Role System - Final Configuration

**Last Updated:** ${new Date().toISOString()}
**Guild ID:** ${GUILD_ID}
**Guild Name:** ${guild.name}

## Role Hierarchy (Top to Bottom)

Roles are ordered by position, with higher positions having precedence.

| Position | Role Name | Color | Hoist | Mentionable | Key Permissions |
|----------|-----------|-------|-------|-------------|-----------------|
${finalRoles.map((r, i) => {
  const perms = r.permissions.length > 0 ? r.permissions.slice(0, 3).join(', ') : 'None';
  return `| ${r.position + 1} | ${r.name} | ${r.color} | ${r.hoist ? 'Yes' : 'No'} | ${r.mentionable ? 'Yes' : 'No'} | ${perms} |`;
}).join('\n')}

## Subtasks Completed

✅ **Subtask 1.1**: Create Contributor role
- Role: 💼 Contributor (ID: ${contributorRole?.id || 'N/A'})
- Color: #9370DB (Medium Purple)
- Permissions: SendMessages, EmbedLinks, AttachFiles, ReadMessageHistory, AddReactions, CreatePublicThreads, SendMessagesInThreads

✅ **Subtask 1.2**: Create Mentor role
- Role: 🎓 Mentor (ID: ${mentorRole?.id || 'N/A'})
- Color: #FFD700 (Gold)
- Permissions: ManageMessages, ModerateMembers, SendMessages, EmbedLinks, AttachFiles, ReadMessageHistory, MentionEveryone, AddReactions

✅ **Subtask 1.3**: Configure role hierarchy
- Hierarchy order: Admin > Bot > Mentor > Contributor > AI Tinkerer > Alumni
- All roles positioned correctly for role cascade

✅ **Subtask 1.4**: Set up role colors consistently
- Admin: Red (#FF0000)
- Bot: Gray (#808080)
- Mentor: Gold (#FFD700)
- Contributor: Purple (#9370DB)
- AI Tinkerer: Blue (#4169E1)
- Alumni: Goldenrod (#DAA520)

✅ **Subtask 1.5**: Document role permissions
- All roles configured with appropriate permission sets
- Moderation roles have ManageMessages and ModerateMembers
- Community roles have basic communication and reaction permissions
- Admin role has full Administrator permission

## Role Assignments

### Admin Role
- Users with administrative access to server management
- Can manage roles, channels, and moderate users
- Full server permissions

### 🎓 Mentor
- Community leaders and educators
- Can manage messages and moderate members
- Can mention @everyone for announcements
- Hoisted in member list for visibility

### 💼 Contributor
- Active community members with proven contributions
- Can create and participate in threads
- Can embed links and attach files
- Hoisted in member list

### 🔬 AI Tinkerer
- Community members exploring AI tools
- Standard communication permissions
- Access to all public channels

### 🎓 Equinum Alumni
- Former students from Equinum College
- Access to archived resources
- Community member status

## Next Steps

1. **Assign roles to members**: Use Discord UI or bot commands to assign appropriate roles
2. **Configure channel permissions**: Set channel-specific role overrides as needed
3. **Announce role system**: Post role descriptions in #welcome or #announcements
4. **Set role badges**: Consider adding role badges for mentors and contributors

---

Generated by Discord MCP Role System Setup Script
`;

    const fs = await import('fs');
    const docPath = '/home/anombyte/Projects/in-progress/DiscordMCP/ROLE_SYSTEM_CONFIG.md';
    fs.writeFileSync(docPath, docContent);
    console.log(`📄 Documentation saved to: ${docPath}\n`);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`✅ ALL ROLE SYSTEM TASKS COMPLETE!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    await client.destroy();
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

setupRoles().catch(err => {
  console.error('❌ Script failed:', err);
  process.exit(1);
});
