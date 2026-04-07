/**
 * Health/Status Tool - [M1] Improvement
 * Exposes bot health metrics, cache stats, and rate limit status
 */

import { z } from 'zod';
import { createRequire } from 'node:module';
import { ToolContext, ToolResponse } from './types.js';
import { getRateLimitManager } from '../rateLimiter.js';
import { formatErrorResponse } from '../errors.js';

const healthSchema = z.object({});
const require = createRequire(import.meta.url);
const discordJsVersion = require('discord.js').version as string;

/**
 * Get comprehensive health and status information about the bot
 */
export async function getHealthStatusHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    healthSchema.parse(args);
    const { client } = ctx;

    // Get rate limiter status
    const rateLimiter = getRateLimitManager();
    const rateLimitStatus = rateLimiter?.getStatus() ?? {
      queueLength: 0,
      globalRateLimited: false,
      buckets: []
    };

    // Build health report
    const health = {
      status: client.token ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: {
        process: process.uptime(),
        client: client.uptime ?? 0
      },
      bot: {
        id: client.user?.id ?? null,
        tag: client.user?.tag ?? null,
        ready: client.isReady(),
        ping: client.ws?.ping ?? null,
        mode: 'rest-only'
      },
      cache: {
        guilds: client.guilds.cache.size,
        channels: client.channels.cache.size,
        users: client.users.cache.size,
        emojis: client.emojis.cache.size
      },
      rateLimit: rateLimitStatus,
      memory: {
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
        unit: 'MB'
      },
      versions: {
        node: process.version,
        discordjs: discordJsVersion
      }
    };

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(health, null, 2)
      }]
    };
  } catch (error) {
    return formatErrorResponse(error);
  }
}
