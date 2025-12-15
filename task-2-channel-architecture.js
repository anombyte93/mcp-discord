#!/usr/bin/env node

/**
 * Task 2: Channel Architecture Optimization for RuneDev (AI Tinkerers)
 * Guild ID: 1375687159423696927
 *
 * Objective:
 * 1. Reorganize category positions for better flow
 * 2. Create "🚀 START HERE" category at top with #welcome and #rules
 * 3. Consolidate redundant channels
 * 4. Ensure Claude Hub stays prominent (position 1 or 2)
 * 5. Update channel topics for clarity
 */

import { Client, GatewayIntentBits, ChannelType } from 'discord.js';
import { config } from 'dotenv';

config();

const GUILD_ID = '1375687159423696927';
const TOKEN = process.env.DISCORD_TOKEN;

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages] });

/**
 * Channel architecture plan
 * Position 0: 🚀 START HERE (welcome, rules)
 * Position 1: 🤖 Claude Hub (keep prominent)
 * Position 2: 💬 Community
 * Position 3: 🧠 AI Tools
 * Position 4: 🔐 Security
 * Position 5: 📚 Learning
 * Position 6: 📰 Resources
 * Position 7: 💻 Development
 * Position 8: 🎙️ Voice
 * Position 9: 🎓 Equinum Archive
 */

const TARGET_ARCHITECTURE = [
  {
    name: '🚀 START HERE',
    position: 0,
    channels: [
      { name: 'welcome', topic: 'Welcome to AI Tinkerers - Start here for an overview' },
      { name: 'rules', topic: 'Community guidelines and server rules' }
    ]
  },
  {
    name: '🤖 Claude Hub',
    position: 1,
    channels: [
      { name: 'notifications', topic: 'Bot notifications and system messages' },
      { name: 'ideas', topic: 'Share AI ideas and project concepts' },
      { name: 'project-status', topic: 'Project status updates and progress' },
      { name: 'research', topic: 'AI research discussions and findings' },
      { name: 'tasks', topic: 'Task assignments and tracking' },
      { name: 'shipped', topic: 'Celebrate completed projects and ships' }
    ]
  },
  {
    name: '💬 Community',
    position: 2,
    channels: [
      { name: 'general', topic: 'General discussion and announcements' }
    ]
  },
  {
    name: '🧠 AI Tools',
    position: 3,
    channels: [
      { name: 'prompts', topic: 'Share and discuss AI prompts' },
      { name: 'ai-projects', topic: 'AI project ideas and demonstrations' },
      { name: 'bots-scripts', topic: 'AI bots and automation scripts' },
      { name: 'ai-feeds', topic: 'AI news and updates' }
    ]
  },
  {
    name: '🔐 Security',
    position: 4,
    channels: [
      { name: 'security', topic: 'Security discussions and tools' },
      { name: 'vuln-research', topic: 'Vulnerability research and analysis' },
      { name: 'osint', topic: 'Open source intelligence techniques' }
    ]
  },
  {
    name: '📚 Learning',
    position: 5,
    channels: [
      { name: 'teaching', topic: 'Learning resources and educational content' },
      { name: 'learning-logs', topic: 'Share your learning journey' },
      { name: 'resources', topic: 'Curated learning materials' }
    ]
  },
  {
    name: '📰 Resources',
    position: 6,
    channels: [
      { name: 'news', topic: 'AI and tech industry news' },
      { name: 'industry', topic: 'Industry insights and trends' },
      { name: 'tool-spotlight', topic: 'Featured AI tools and platforms' }
    ]
  },
  {
    name: '💻 Development',
    position: 7,
    channels: [
      { name: 'git', topic: 'Git and version control' },
      { name: 'code-snippets', topic: 'Share code snippets and examples' },
      { name: 'debug', topic: 'Debugging and troubleshooting' }
    ]
  },
  {
    name: '🎙️ Voice',
    position: 8,
    channels: [
      { name: 'voice-lounge', topic: 'Voice chat lounge for community hangouts' }
    ]
  },
  {
    name: '🎓 Equinum Archive',
    position: 9,
    channels: [
      { name: 'class-recordings', topic: 'Archived class recordings (Equinum Alumni)' },
      { name: 'class-resources', topic: 'Course materials and resources (Equinum Alumni)' },
      { name: 'webinar-resources', topic: 'Webinar recordings and notes (Equinum Alumni)' },
      { name: 'zoom-chat-logs', topic: 'Archived chat logs (Equinum Alumni)' },
      { name: '2025-class-resources', topic: '2025 class resources (Equinum Alumni)' },
      { name: 'evening-class-resources', topic: 'Evening class materials (Equinum Alumni)' },
      { name: 'in-class-content', topic: 'In-person class summaries (Equinum Alumni)' }
    ]
  }
];

async function getGuild() {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    console.log(`✅ Connected to guild: ${guild.name} (${GUILD_ID})`);
    return guild;
  } catch (error) {
    console.error('❌ Failed to fetch guild:', error.message);
    process.exit(1);
  }
}

async function getCurrentStructure(guild) {
  console.log('\n📊 Current Server Structure:');
  console.log('━'.repeat(60));

  const categories = guild.channels.cache.filter(ch => ch.type === ChannelType.GuildCategory);
  const textChannels = guild.channels.cache.filter(ch => ch.type === ChannelType.GuildText);
  const voiceChannels = guild.channels.cache.filter(ch => ch.type === ChannelType.GuildVoice);

  console.log(`Categories: ${categories.size}`);
  categories.forEach((cat, idx) => {
    console.log(`  ${idx}: [${cat.position}] ${cat.name}`);
  });

  console.log(`\nText Channels: ${textChannels.size}`);
  console.log(`Voice Channels: ${voiceChannels.size}`);
  console.log(`Total Channels: ${textChannels.size + voiceChannels.size}`);

  return { categories: Array.from(categories.values()), textChannels: Array.from(textChannels.values()), voiceChannels: Array.from(voiceChannels.values()) };
}

async function reorganizeChannels(guild) {
  console.log('\n🔄 Reorganizing Channel Architecture...');
  console.log('━'.repeat(60));

  const stats = {
    categoriesReordered: 0,
    channelsReordered: 0,
    topicsUpdated: 0,
    channelsCreated: 0,
    errors: []
  };

  // Get current structure
  const { categories: currentCategories } = await getCurrentStructure(guild);

  // Step 1: Reorder/update existing categories and topics
  console.log('\n📍 Step 1: Reorganizing categories...');
  for (const targetCat of TARGET_ARCHITECTURE) {
    try {
      let category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === targetCat.name);

      if (category) {
        // Update position if changed
        if (category.position !== targetCat.position) {
          await category.edit({ position: targetCat.position });
          console.log(`  ✅ Repositioned "${targetCat.name}" to position ${targetCat.position}`);
          stats.categoriesReordered++;
        } else {
          console.log(`  ✓ "${targetCat.name}" already at position ${targetCat.position}`);
        }
      } else {
        // Create new category if it doesn't exist
        category = await guild.channels.create({
          name: targetCat.name,
          type: ChannelType.GuildCategory,
          position: targetCat.position
        });
        console.log(`  ✨ Created new category: "${targetCat.name}" at position ${targetCat.position}`);
        stats.categoriesReordered++;
      }

      // Now handle channels in this category
      console.log(`   Channels in ${targetCat.name}:`);
      for (const targetCh of targetCat.channels) {
        let channel = guild.channels.cache.find(c =>
          c.type === (targetCh.name === 'voice-lounge' ? ChannelType.GuildVoice : ChannelType.GuildText) &&
          c.name === targetCh.name
        );

        if (channel) {
          // Update topic if different
          if (channel.topic !== targetCh.topic) {
            const channelType = channel.type === ChannelType.GuildVoice ? 'voice' : 'text';
            await channel.edit({ topic: targetCh.topic });
            console.log(`    ✅ Updated topic for #${targetCh.name}`);
            stats.topicsUpdated++;
          } else {
            console.log(`    ✓ #${targetCh.name} topic unchanged`);
          }

          // Move to correct category if needed
          if (channel.parentId !== category.id) {
            await channel.edit({ parent: category.id });
            console.log(`    ✅ Moved #${targetCh.name} to ${targetCat.name}`);
            stats.channelsReordered++;
          }
        } else {
          // Create channel if it doesn't exist
          const isVoice = targetCh.name === 'voice-lounge';
          const newChannel = await guild.channels.create({
            name: targetCh.name,
            type: isVoice ? ChannelType.GuildVoice : ChannelType.GuildText,
            parent: category.id,
            topic: targetCh.topic
          });
          console.log(`    ✨ Created new ${isVoice ? 'voice' : 'text'} channel: #${targetCh.name}`);
          stats.channelsCreated++;
        }
      }
    } catch (error) {
      const msg = `Failed to process ${targetCat.name}: ${error.message}`;
      console.error(`  ❌ ${msg}`);
      stats.errors.push(msg);
    }
  }

  return stats;
}

async function finalStructure(guild) {
  console.log('\n✨ Final Server Structure:');
  console.log('━'.repeat(60));

  const { categories } = await getCurrentStructure(guild);

  for (const cat of categories.sort((a, b) => a.position - b.position)) {
    const channels = guild.channels.cache
      .filter(ch => ch.parentId === cat.id)
      .sort((a, b) => a.position - b.position);

    if (channels.size > 0) {
      console.log(`\n${cat.name}`);
      channels.forEach(ch => {
        const icon = ch.type === ChannelType.GuildVoice ? '🔊' : '#';
        const topic = ch.topic ? ` - ${ch.topic}` : '';
        console.log(`  ${icon} ${ch.name}${topic}`);
      });
    }
  }
}

async function main() {
  try {
    console.log('🚀 Task 2: Channel Architecture Optimization');
    console.log('═'.repeat(60));
    console.log(`Guild ID: ${GUILD_ID}`);
    console.log('Mode: Silent (no messages sent)\n');

    // Login to Discord
    console.log('🔐 Logging in to Discord...');
    await client.login(TOKEN);
    console.log('✅ Login successful\n');

    // Get guild
    const guild = await getGuild();

    // Show current structure
    await getCurrentStructure(guild);

    // Reorganize
    const stats = await reorganizeChannels(guild);

    // Show final structure
    await finalStructure(guild);

    // Print summary
    console.log('\n📊 Reorganization Summary:');
    console.log('═'.repeat(60));
    console.log(`✅ Categories reordered: ${stats.categoriesReordered}`);
    console.log(`✅ Channels reordered: ${stats.channelsReordered}`);
    console.log(`✅ Topics updated: ${stats.topicsUpdated}`);
    console.log(`✨ Channels created: ${stats.channelsCreated}`);
    console.log(`⚠️  Errors: ${stats.errors.length}`);

    if (stats.errors.length > 0) {
      console.log('\nErrors encountered:');
      stats.errors.forEach(err => console.log(`  - ${err}`));
    }

    console.log('\n✅ Task 2: Channel Architecture - COMPLETE');

  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  } finally {
    await client.destroy();
  }
}

main();
