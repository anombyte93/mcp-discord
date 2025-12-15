#!/usr/bin/env node
/**
 * Update Channel Topics - Task 6: Content Strategy
 *
 * This script updates the channel topics for the AI Tinkerers content channels:
 * - #ai-feeds (1375687929753505903)
 * - #news (1375687977857978469)
 * - #tool-spotlight (1375688008489111602)
 *
 * Usage:
 *   DISCORD_TOKEN=your-token npx ts-node scripts/update-channel-topics.ts
 *   Or compile and run: node dist/scripts/update-channel-topics.js
 */

import { Client, GatewayIntentBits } from 'discord.js';

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('❌ Error: DISCORD_TOKEN environment variable not set');
  console.error('Usage: DISCORD_TOKEN=your-bot-token npx ts-node scripts/update-channel-topics.ts');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

interface TopicUpdate {
  channelId: string;
  channelName: string;
  topic: string;
}

const updates: TopicUpdate[] = [
  {
    channelId: '1375687929753505903',
    channelName: 'ai-feeds',
    topic: 'Feed aggregation and AI news roundup. Share automated tool feeds, AI-generated summaries, or curated news sources. What works: RSS feeds, newsletter links, AI news summaries.'
  },
  {
    channelId: '1375687977857978469',
    channelName: 'news',
    topic: 'Industry news, AI research breakthroughs, and important announcements. Share articles, research papers, and emerging trends. What works: News links with summaries, breaking AI/tech news, research papers.'
  },
  {
    channelId: '1375688008489111602',
    channelName: 'tool-spotlight',
    topic: 'Weekly feature: Discover and discuss AI tools & platforms. Share tool reviews, tutorial links, and implementation experiences. What works: Tool reviews, tutorials, integration guides, discoveries.'
  }
];

client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user?.tag}`);

  let successCount = 0;
  let errorCount = 0;

  for (const update of updates) {
    try {
      const channel = await client.channels.fetch(update.channelId);
      if (!channel) {
        console.error(`❌ Channel #${update.channelName} (${update.channelId}) not found`);
        errorCount++;
        continue;
      }

      if (!channel.isTextBased()) {
        console.error(`❌ Channel #${update.channelName} is not a text channel`);
        errorCount++;
        continue;
      }

      // Update topic
      await channel.setTopic(update.topic);

      console.log(`✅ Updated #${update.channelName}`);
      console.log(`   ID: ${update.channelId}`);
      console.log(`   Topic: ${update.topic.substring(0, 70)}...`);
      console.log();

      successCount++;
    } catch (error) {
      console.error(`❌ Error updating #${update.channelName}:`);
      if (error instanceof Error) {
        console.error(`   ${error.message}`);
      }
      errorCount++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`📊 Summary: ${successCount} updated, ${errorCount} errors`);
  console.log('='.repeat(60));

  process.exit(errorCount > 0 ? 1 : 0);
});

client.login(token);
