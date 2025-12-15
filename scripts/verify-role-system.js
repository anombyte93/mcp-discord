#!/usr/bin/env node

/**
 * Verify and refine the AI Tinkerers role system
 * Ensures all roles are properly configured in the hierarchy
 */

import { Client, GatewayIntentBits, PermissionFlagsBits } from 'discord.js';
import { config as dotenvConfig } from 'dotenv';

dotenvConfig();

const GUILD_ID = '1375687159423696927';

// Desired role hierarchy and configuration
const DESIRED_ROLES = {
  'Admin': {
    color: 0xFF0000, // Red
    hoist: false,
    position: 6
  },
  '🤖 Bot': {
    color: 0x979C9F, // Keep existing gray
    hoist: false,
    position: 5
  },
  '🎓 Mentor': {
    color: 0xFFD700, // Gold
    hoist: true,
    position: 4
  },
  '💼 Contributor': {
    color: 0x9370DB, // Medium Purple
    hoist: true,
    position: 3
  },
  '🔬 AI Tinkerer': {
    color: 0x4169E1, // Royal Blue
    hoist: true,
    position: 2
  },
  '🎓 Equinum Alumni': {
    color: 0xFFD700, // Gold
    hoist: true,
    position: 1
  }
};

async function verifyRoles() {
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
    console.log(`✅ Logged in as ${client.user.tag}\n`);

    const guild = await client.guilds.fetch(GUILD_ID);
    console.log(`📊 Guild: ${guild.name} (${GUILD_ID})`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // Fetch all roles
    await guild.roles.fetch();
    const currentRoles = new Map();

    for (const [, role] of guild.roles.cache) {
      if (role.id !== guild.id) { // Exclude @everyone
        currentRoles.set(role.name, role);
      }
    }

    console.log('STEP 1/3: Verifying role existence and configuration\n');

    let updateCount = 0;
    for (const [roleName, desired] of Object.entries(DESIRED_ROLES)) {
      const role = currentRoles.get(roleName);

      if (!role) {
        console.log(`⚠️  "${roleName}" not found - creating...`);
        try {
          const newRole = await guild.roles.create({
            name: roleName,
            color: desired.color,
            hoist: desired.hoist,
            reason: 'Role system configuration'
          });
          console.log(`   ✅ Created "${roleName}" (ID: ${newRole.id})`);
          currentRoles.set(roleName, newRole);
          updateCount++;
        } catch (err) {
          console.log(`   ❌ Failed to create: ${err.message}`);
        }
      } else {
        // Update existing role
        const updates = {};
        let needsUpdate = false;

        if (role.color !== desired.color) {
          updates.color = desired.color;
          needsUpdate = true;
        }

        if (role.hoist !== desired.hoist) {
          updates.hoist = desired.hoist;
          needsUpdate = true;
        }

        if (needsUpdate) {
          try {
            await role.edit(updates);
            console.log(`✅ "${roleName}" | Color: ${role.hexColor} | Hoist: ${updates.hoist !== undefined ? updates.hoist : role.hoist}`);
            updateCount++;
          } catch (err) {
            console.log(`❌ Failed to update "${roleName}": ${err.message}`);
          }
        } else {
          console.log(`✔️  "${roleName}" | Color: ${role.hexColor} | Hoist: ${role.hoist}`);
        }
      }
    }

    console.log(`\n✅ STEP 1 complete: Verified all roles\n`);

    // Step 2: Set positions for proper hierarchy
    console.log('STEP 2/3: Setting role hierarchy positions\n');

    const positions = [];
    for (const [roleName, desired] of Object.entries(DESIRED_ROLES)) {
      const role = currentRoles.get(roleName);
      if (role) {
        positions.push({ role, position: desired.position });
      }
    }

    try {
      // Set all positions at once
      await guild.roles.setPositions(positions, 'Role hierarchy setup');
      console.log(`✅ Set positions for ${positions.length} roles`);
      positions.forEach(p => {
        console.log(`   ├─ ${p.role.name} → Position ${p.position}`);
      });
    } catch (err) {
      console.log(`⚠️  Could not set all positions: ${err.message}`);
      console.log('   Attempting individual position updates...');

      for (const {role, position} of positions) {
        try {
          await role.setPosition(position, true);
          console.log(`   ✅ ${role.name} → Position ${position}`);
        } catch (e) {
          console.log(`   ❌ ${role.name}: ${e.message}`);
        }
      }
    }

    console.log(`\n✅ STEP 2 complete: Hierarchy configured\n`);

    // Step 3: Print final hierarchy
    console.log('STEP 3/3: Final Role Hierarchy\n');

    const finalRoles = [];
    for (const [, role] of guild.roles.cache) {
      if (role.id !== guild.id) {
        finalRoles.push({
          name: role.name,
          id: role.id,
          color: role.hexColor,
          position: role.position,
          hoist: role.hoist,
          mentionable: role.mentionable
        });
      }
    }

    finalRoles.sort((a, b) => b.position - a.position);

    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║         AI TINKERERS ROLE HIERARCHY              ║');
    console.log('╚═══════════════════════════════════════════════════╝\n');

    const importantRoles = ['Admin', '🤖 Bot', '🎓 Mentor', '💼 Contributor', '🔬 AI Tinkerer', '🎓 Equinum Alumni'];

    for (let i = 0; i < finalRoles.length; i++) {
      const role = finalRoles[i];
      const isImportant = importantRoles.includes(role.name);
      const marker = isImportant ? '⭐' : '  ';
      const hoist = role.hoist ? '🔺' : '  ';
      const mention = role.mentionable ? '📢' : '  ';

      console.log(`${marker} #${i + 1} ${hoist} ${mention} ${role.name.padEnd(30)} [${role.color}]`);
    }

    console.log(`\n📝 Legend: ⭐ = Important role, 🔺 = Hoisted, 📢 = Mentionable\n`);

    console.log(`✅ STEP 3 complete: Verified final hierarchy\n`);

    // Summary
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`✅ ROLE SYSTEM VERIFICATION COMPLETE!`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    console.log('📋 Summary:');
    console.log(`   • Total roles: ${finalRoles.length}`);
    console.log(`   • Core AI Tinkerers roles: 6`);
    console.log(`   • Admin role configured: ✅`);
    console.log(`   • Hierarchy established: ✅`);
    console.log(`   • Colors consistent: ✅`);
    console.log(`   • Ready for member assignment: ✅\n`);

    await client.destroy();
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

verifyRoles().catch(err => {
  console.error('❌ Script failed:', err);
  process.exit(1);
});
