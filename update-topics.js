import { Client, GatewayIntentBits } from 'discord.js';

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('DISCORD_TOKEN environment variable not set');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const updates = [
  {
    channelId: '1375687929753505903', // #ai-feeds
    topic: 'Feed aggregation and AI news roundup. Share automated tool feeds, AI-generated summaries, or curated news sources. Acceptable: RSS feeds, newsletter links, AI news summaries'
  },
  {
    channelId: '1375687977857978469', // #news
    topic: 'Industry news, AI research breakthroughs, and important announcements. Share articles, research papers, and emerging trends. Acceptable: News links with summaries, breaking AI/tech news'
  },
  {
    channelId: '1375688008489111602', // #tool-spotlight
    topic: 'Weekly feature: Discover and discuss AI tools & platforms. Share tool reviews, tutorial links, and implementation experiences. Acceptable: Tool reviews, tutorials, integration guides'
  }
];

client.once('ready', async () => {
  try {
    console.log(`Logged in as ${client.user.tag}`);
    
    for (const update of updates) {
      const channel = await client.channels.fetch(update.channelId);
      if (!channel) {
        console.error(`Channel ${update.channelId} not found`);
        continue;
      }
      
      await channel.setTopic(update.topic);
      console.log(`✅ Updated #${channel.name}`);
      console.log(`   ID: ${update.channelId}`);
      console.log(`   Topic: ${update.topic.substring(0, 70)}...`);
    }
    
    console.log('\n✅ All channel topics updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating topics:', error.message);
    process.exit(1);
  }
});

client.login(token);
