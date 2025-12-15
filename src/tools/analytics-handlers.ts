/**
 * Analytics Tool Handlers
 * Handles MCP requests for server analytics and metrics
 */

import { Client, TextChannel, EmbedBuilder } from 'discord.js';
import { ToolResponse, ToolContext } from './types.js';
import {
  initializeAnalyticsInfrastructure,
  analyzeServerMetrics,
  analyzeChannelMetrics,
  postAnalyticsReport,
  cleanupAnalyticsData,
} from './analytics.js';

/**
 * Handle discord_initialize_analytics
 * Creates #server-stats channel and webhook in specified category
 */
export async function initializeAnalyticsHandler(
  client: Client,
  input: Record<string, unknown>,
  _context: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, categoryId } = input as {
      guildId: string;
      categoryId: string;
    };

    if (!guildId || !categoryId) {
      return {
        content: [
          {
            type: 'text',
            text: 'Error: guildId and categoryId are required',
          }
        ],
        isError: true,
      };
    }

    const result = await initializeAnalyticsInfrastructure(
      client,
      guildId,
      categoryId
    );

    return {
      content: [
        {
          type: 'text',
          text: `✅ Analytics infrastructure initialized!\n\n**Channel:** #server-stats (${result.channelId})\n**Webhook:** Configured for automated reporting\n\nReady to post weekly analytics reports.`,
        }
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error initializing analytics: ${(error as Error).message}`,
        }
      ],
      isError: true,
    };
  }
}

/**
 * Handle discord_analyze_server_metrics
 * Analyzes server-wide statistics
 */
export async function analyzeServerMetricsHandler(
  client: Client,
  input: Record<string, unknown>,
  _context: ToolContext
): Promise<ToolResponse> {
  try {
    const { guildId, daysBack = 7 } = input as {
      guildId: string;
      daysBack?: number;
    };

    if (!guildId) {
      return {
        content: [
          {
            type: 'text',
            text: 'Error: guildId is required',
          }
        ],
        isError: true,
      };
    }

    const metrics = await analyzeServerMetrics(client, guildId, daysBack);

    // Format as markdown report
    const report = `
**📊 Server Analytics Report**
**Period:** Last ${daysBack} days
**Generated:** ${metrics.timestamp.toISOString()}

**Overview:**
- Total Messages: ${metrics.totalMessages}
- Active Members: ${metrics.activeMembers.size}
- New Members: ${metrics.newMembers}
- Week Number: ${metrics.weekNumber}

**Top 5 Channels:**
${metrics.topChannels
  .slice(0, 5)
  .map((ch, idx) => `${idx + 1}. #${ch.name} - ${ch.count} messages`)
  .join('\n')}

**Channel Activity:**
${Array.from(metrics.channelActivity.entries())
  .map(([name, count]) => `- #${name}: ${count} messages`)
  .join('\n')}
    `.trim();

    return {
      content: [
        {
          type: 'text',
          text: report,
        }
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error analyzing server metrics: ${(error as Error).message}`,
        }
      ],
      isError: true,
    };
  }
}

/**
 * Handle discord_analyze_channel_metrics
 * Analyzes specific channel statistics
 */
export async function analyzeChannelMetricsHandler(
  client: Client,
  input: Record<string, unknown>,
  _context: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, daysBack = 7 } = input as {
      channelId: string;
      daysBack?: number;
    };

    if (!channelId) {
      return {
        type: 'text',
        text: 'Error: channelId is required',
      };
    }

    const channel = await client.channels.fetch(channelId);
    if (!channel?.isTextBased()) {
      return {
        type: 'text',
        text: 'Error: Channel not found or is not a text channel',
      };
    }

    const metrics = await analyzeChannelMetrics(
      channel as TextChannel,
      daysBack
    );

    const report = `
**📈 Channel Analytics: #${metrics.channelName}**
**Period:** Last ${daysBack} days

**Engagement Metrics:**
- Total Messages: ${metrics.messageCount}
- Unique Authors: ${metrics.uniqueAuthors}
- Total Reactions: ${metrics.reactions}
- Thread Replies: ${metrics.replies}

**Health Indicators:**
- Messages/Author: ${(metrics.messageCount / (metrics.uniqueAuthors || 1)).toFixed(1)}
- Reaction Engagement: ${metrics.reactions} total reactions
- Thread Activity: ${metrics.replies} thread responses
    `.trim();

    return {
      type: 'text',
      text: report,
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error analyzing channel metrics: ${(error as Error).message}`,
        }
      ],
      isError: true,
    };
  }
}

/**
 * Handle discord_post_analytics_report
 * Posts formatted analytics report via webhook
 */
export async function postAnalyticsReportHandler(
  _client: Client,
  input: Record<string, unknown>,
  _context: ToolContext
): Promise<ToolResponse> {
  try {
    const { webhookUrl, weekNumber, totalMessages, activeMembers, topChannels } =
      input as {
        webhookUrl: string;
        weekNumber: number;
        totalMessages: number;
        activeMembers: number;
        topChannels: Array<{ name: string; count: number }>;
      };

    if (!webhookUrl || !topChannels) {
      return {
        type: 'text',
        text: 'Error: webhookUrl and topChannels are required',
      };
    }

    // Build embed
    const embed = new EmbedBuilder()
      .setColor('#7B68EE')
      .setTitle(`📊 Weekly Server Analytics - Week ${weekNumber}`)
      .setTimestamp()
      .addFields(
        {
          name: '📈 Overview',
          value: `**Total Messages:** ${totalMessages}\n**Active Members:** ${activeMembers}`,
          inline: false,
        },
        {
          name: '🏆 Top Channels',
          value: topChannels
            .map((ch) => `#${ch.name} - ${ch.count} messages`)
            .join('\n'),
          inline: false,
        }
      );

    // Send webhook
    const payload = {
      username: 'Analytics Bot',
      embeds: [embed.toJSON()],
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.statusText}`);
    }

    return {
      type: 'text',
      text: `✅ Analytics report posted successfully to #server-stats`,
    };
  } catch (error) {
    return {
      type: 'text',
      text: `Error posting analytics report: ${(error as Error).message}`,
    };
  }
}

/**
 * Handle discord_cleanup_analytics_data
 * Removes old analytics messages
 */
export async function cleanupAnalyticsDataHandler(
  client: Client,
  input: Record<string, unknown>,
  _context: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, daysOld = 30 } = input as {
      channelId: string;
      daysOld?: number;
    };

    if (!channelId) {
      return {
        type: 'text',
        text: 'Error: channelId is required',
      };
    }

    const channel = await client.channels.fetch(channelId);
    if (!channel?.isTextBased()) {
      return {
        type: 'text',
        text: 'Error: Channel not found or is not a text channel',
      };
    }

    const deletedCount = await cleanupAnalyticsData(
      channel as TextChannel,
      daysOld
    );

    return {
      type: 'text',
      text: `✅ Cleanup complete: Removed ${deletedCount} messages older than ${daysOld} days`,
    };
  } catch (error) {
    return {
      type: 'text',
      text: `Error cleaning up analytics data: ${(error as Error).message}`,
    };
  }
}
