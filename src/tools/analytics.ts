/**
 * Analytics Tools for Task 9: Server Metrics & Analytics
 *
 * Purpose: Provides tools for collecting, calculating, and posting
 * server analytics and metrics to Discord channels.
 *
 * Features:
 * - Server-wide message/activity analytics
 * - Per-channel engagement metrics
 * - Weekly statistics aggregation
 * - Webhook-based automated reporting
 * - Member activity tracking
 */

import { Client, TextChannel, Guild, EmbedBuilder } from 'discord.js';

interface AnalyticsMetrics {
  totalMessages: number;
  activeMembers: Set<string>;
  newMembers: number;
  channelActivity: Map<string, number>;
  topChannels: Array<{ name: string; count: number; changePercent: number }>;
  timestamp: Date;
  weekNumber: number;
}

interface ChannelStats {
  channelId: string;
  channelName: string;
  messageCount: number;
  uniqueAuthors: number;
  reactions: number;
  replies: number;
  changePercent: number;
}

/**
 * Analyzes server-wide statistics
 */
export async function analyzeServerMetrics(
  client: Client,
  guildId: string,
  daysBack: number = 7
): Promise<AnalyticsMetrics> {
  const guild = await client.guilds.fetch(guildId);
  const now = Date.now();
  const cutoffTime = now - (daysBack * 24 * 60 * 60 * 1000);

  const metrics: AnalyticsMetrics = {
    totalMessages: 0,
    activeMembers: new Set(),
    newMembers: 0,
    channelActivity: new Map(),
    topChannels: [],
    timestamp: new Date(),
    weekNumber: Math.ceil((now % (52 * 7 * 24 * 60 * 60 * 1000)) / (7 * 24 * 60 * 60 * 1000)),
  };

  // Iterate through all text channels
  for (const [, channel] of guild.channels.cache) {
    if (channel.isTextBased() && !channel.isDMBased()) {
      try {
        const textChannel = channel as TextChannel;
        let channelMessageCount = 0;
        let collectionTimestamp = now;

        // Fetch messages in batches
        let lastId: string | undefined = undefined;
        let batchCount = 0;
        const maxBatches = 5; // Limit to prevent rate limits

        while (batchCount < maxBatches) {
          const messages = await textChannel.messages.fetch({
            limit: 100,
            before: lastId,
          });

          if (messages.size === 0) break;

          for (const [, message] of messages) {
            // Only count messages within time window
            if (message.createdTimestamp >= cutoffTime) {
              channelMessageCount++;
              metrics.activeMembers.add(message.author.id);
            }
          }

          lastId = messages.last()?.id;
          batchCount++;

          // Stop if we've gone past the time window
          if (messages.last()?.createdTimestamp || 0 < cutoffTime) {
            break;
          }
        }

        if (channelMessageCount > 0) {
          metrics.channelActivity.set(channel.name, channelMessageCount);
          metrics.totalMessages += channelMessageCount;
        }
      } catch (error) {
        console.error(`Failed to analyze channel ${channel.name}:`, error);
      }
    }
  }

  // Build top channels list
  const sortedChannels = Array.from(metrics.channelActivity.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({
      name,
      count,
      changePercent: 0, // Would be calculated with historical data
    }));

  metrics.topChannels = sortedChannels;

  return metrics;
}

/**
 * Analyzes individual channel statistics
 */
export async function analyzeChannelMetrics(
  channel: TextChannel,
  daysBack: number = 7
): Promise<ChannelStats> {
  const now = Date.now();
  const cutoffTime = now - (daysBack * 24 * 60 * 60 * 1000);

  let messageCount = 0;
  let reactions = 0;
  let replies = 0;
  const authors = new Set<string>();

  try {
    let lastId: string | undefined = undefined;
    let batchCount = 0;
    const maxBatches = 5;

    while (batchCount < maxBatches) {
      const messages = await channel.messages.fetch({
        limit: 100,
        before: lastId,
      });

      if (messages.size === 0) break;

      for (const [, message] of messages) {
        if (message.createdTimestamp >= cutoffTime) {
          messageCount++;
          authors.add(message.author.id);
          reactions += message.reactions.cache.size;

          // Count replies to this message
          const thread = message.thread;
          if (thread) {
            try {
              const threadMessages = await thread.messages.fetch();
              replies += threadMessages.size;
            } catch (error) {
              console.error(`Failed to fetch thread messages:`, error);
            }
          }
        }
      }

      lastId = messages.last()?.id;
      batchCount++;

      if ((messages.last()?.createdTimestamp || 0) < cutoffTime) {
        break;
      }
    }
  } catch (error) {
    console.error(`Failed to analyze channel metrics:`, error);
  }

  return {
    channelId: channel.id,
    channelName: channel.name,
    messageCount,
    uniqueAuthors: authors.size,
    reactions,
    replies,
    changePercent: 0, // Would calculate with historical data
  };
}

/**
 * Formats metrics as a Discord embed
 */
export function formatMetricsEmbed(metrics: AnalyticsMetrics): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor('#7B68EE')
    .setTitle(`📊 Weekly Server Analytics - Week ${metrics.weekNumber}`)
    .setTimestamp(metrics.timestamp)
    .addFields(
      {
        name: '📈 Overview',
        value: `**Total Messages:** ${metrics.totalMessages}\n**Active Members:** ${metrics.activeMembers.size}\n**New Members:** ${metrics.newMembers}`,
        inline: false,
      },
      {
        name: '🏆 Top 5 Channels',
        value: metrics.topChannels
          .slice(0, 5)
          .map((ch, idx) => `${idx + 1}. #${ch.name} - ${ch.count} messages`)
          .join('\n'),
        inline: false,
      }
    );

  return embed;
}

/**
 * Creates an analytics report and posts to webhook
 */
export async function postAnalyticsReport(
  webhookUrl: string,
  metrics: AnalyticsMetrics,
  templatePath?: string
): Promise<void> {
  try {
    // Build the message payload
    const payload = {
      username: 'Analytics Bot',
      avatar_url: 'https://discord.com/assets/8827a58c4c7b0d11f6c8de99fded60b2.png',
      embeds: [formatMetricsEmbed(metrics).toJSON()],
      content: `📊 **Weekly Analytics Report**\nWeek ${metrics.weekNumber} - ${metrics.timestamp.toLocaleDateString()}`,
    };

    // Send webhook message
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.statusText}`);
    }

    console.log('Analytics report posted successfully');
  } catch (error) {
    console.error('Failed to post analytics report:', error);
    throw error;
  }
}

/**
 * Initializes analytics infrastructure
 * Creates #server-stats channel if it doesn't exist
 */
export async function initializeAnalyticsInfrastructure(
  client: Client,
  guildId: string,
  categoryId: string
): Promise<{ channelId: string; webhookUrl: string }> {
  const guild = await client.guilds.fetch(guildId);
  const category = guild.channels.cache.get(categoryId);

  if (!category?.isCategory()) {
    throw new Error(`Category ${categoryId} not found or is not a category`);
  }

  // Check if channel already exists
  let statsChannel = guild.channels.cache.find(
    (ch) => ch.name === 'server-stats' && ch.parentId === categoryId
  ) as TextChannel | undefined;

  // Create channel if it doesn't exist
  if (!statsChannel) {
    statsChannel = (await guild.channels.create({
      name: 'server-stats',
      type: 0, // Text channel
      parent: category,
      topic: 'Weekly analytics and server metrics',
      reason: 'Task 9: Analytics & Metrics Infrastructure',
    })) as TextChannel;

    console.log(`Created #server-stats channel: ${statsChannel.id}`);
  }

  // Create webhook for automated reporting
  const webhooks = await statsChannel.fetchWebhooks();
  let webhook = webhooks.find((wh) => wh.name === 'Analytics Bot');

  if (!webhook) {
    webhook = await statsChannel.createWebhook({
      name: 'Analytics Bot',
      reason: 'Task 9: Automated Analytics Reporting',
    });

    console.log(`Created Analytics Bot webhook: ${webhook.id}`);
  }

  return {
    channelId: statsChannel.id,
    webhookUrl: webhook.url || '',
  };
}

/**
 * Cleans up analytics data older than specified days
 */
export async function cleanupAnalyticsData(
  channel: TextChannel,
  daysOld: number = 30
): Promise<number> {
  const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
  let deletedCount = 0;

  try {
    let lastId: string | undefined = undefined;

    while (true) {
      const messages = await channel.messages.fetch({
        limit: 100,
        before: lastId,
      });

      if (messages.size === 0) break;

      for (const [, message] of messages) {
        if (message.createdTimestamp < cutoffTime && message.author.isBot()) {
          try {
            await message.delete();
            deletedCount++;
          } catch (error) {
            console.error(`Failed to delete message:`, error);
          }
        }
      }

      lastId = messages.last()?.id;

      if ((messages.last()?.createdTimestamp || 0) < cutoffTime) {
        break;
      }
    }
  } catch (error) {
    console.error('Failed to cleanup analytics data:', error);
  }

  return deletedCount;
}
