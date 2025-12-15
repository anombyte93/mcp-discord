import { Client, RESTEvents } from 'discord.js';
import { logRateLimited, warn, info, debug } from './logger.js';

interface RateLimitBucket {
  remaining: number;
  resetAt: number;
  limit: number;
}

interface QueuedOperation<T> {
  execute: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
  route: string;
  priority: number;
}

/**
 * Rate limit manager for Discord API operations
 * Tracks rate limit buckets and queues operations to avoid hitting limits
 */
export class RateLimitManager {
  private buckets: Map<string, RateLimitBucket> = new Map();
  private queue: QueuedOperation<unknown>[] = [];
  private processing = false;
  private globalRateLimitUntil = 0;

  constructor(private client: Client) {
    this.setupRateLimitListeners();
  }

  /**
   * Setup listeners for rate limit events from discord.js
   */
  private setupRateLimitListeners(): void {
    // Listen for rate limit events from the REST client
    this.client.rest.on(RESTEvents.RateLimited, (info) => {
      const { route, timeToReset, global, limit } = info;

      logRateLimited(route, timeToReset, global);

      if (global) {
        this.globalRateLimitUntil = Date.now() + timeToReset;
        warn('Global rate limit hit', { timeToReset });
      } else {
        this.buckets.set(route, {
          remaining: 0,
          resetAt: Date.now() + timeToReset,
          limit: limit
        });
      }
    });

    // Listen for response headers to track bucket state
    this.client.rest.on(RESTEvents.Response, (request, response) => {
      const route = request.path;
      const remaining = parseInt(response.headers.get('x-ratelimit-remaining') || '1');
      const reset = parseInt(response.headers.get('x-ratelimit-reset-after') || '0') * 1000;
      const limit = parseInt(response.headers.get('x-ratelimit-limit') || '10');

      if (route && !isNaN(remaining)) {
        this.buckets.set(route, {
          remaining,
          resetAt: Date.now() + reset,
          limit
        });
        debug('Rate limit bucket updated', { route, remaining, resetAt: Date.now() + reset });
      }
    });
  }

  /**
   * Execute an operation through the rate limit queue
   * Higher priority operations are processed first (lower number = higher priority)
   */
  async execute<T>(
    route: string,
    operation: () => Promise<T>,
    priority = 5
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({
        execute: operation,
        resolve: resolve as (value: unknown) => void,
        reject,
        route,
        priority
      });

      // Sort by priority (lower = higher priority)
      this.queue.sort((a, b) => a.priority - b.priority);

      this.processQueue();
    });
  }

  /**
   * Process the operation queue respecting rate limits
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      // Check global rate limit
      if (this.globalRateLimitUntil > Date.now()) {
        const waitTime = this.globalRateLimitUntil - Date.now();
        warn('Waiting for global rate limit', { waitTime });
        await this.sleep(waitTime);
        continue;
      }

      const item = this.queue[0];
      const bucket = this.buckets.get(item.route);

      // Check bucket-specific rate limit
      if (bucket && bucket.remaining === 0 && bucket.resetAt > Date.now()) {
        const waitTime = bucket.resetAt - Date.now();
        debug('Waiting for bucket rate limit', { route: item.route, waitTime });
        await this.sleep(Math.min(waitTime, 5000)); // Cap wait time at 5s
        continue;
      }

      // Remove from queue and execute
      this.queue.shift();

      try {
        const result = await item.execute();
        item.resolve(result);

        // Update bucket remaining count
        if (bucket) {
          bucket.remaining = Math.max(0, bucket.remaining - 1);
        }
      } catch (error) {
        item.reject(error);
      }

      // Small delay between operations to avoid burst
      await this.sleep(50);
    }

    this.processing = false;
  }

  /**
   * Get current rate limit status for monitoring
   */
  getStatus(): {
    queueLength: number;
    globalRateLimited: boolean;
    buckets: Array<{ route: string; remaining: number; resetIn: number }>;
  } {
    const now = Date.now();
    return {
      queueLength: this.queue.length,
      globalRateLimited: this.globalRateLimitUntil > now,
      buckets: Array.from(this.buckets.entries())
        .filter(([_, b]) => b.resetAt > now)
        .map(([route, bucket]) => ({
          route,
          remaining: bucket.remaining,
          resetIn: bucket.resetAt - now
        }))
    };
  }

  /**
   * Check if an operation can be executed immediately
   */
  canExecuteNow(route: string): boolean {
    if (this.globalRateLimitUntil > Date.now()) {
      return false;
    }

    const bucket = this.buckets.get(route);
    if (bucket && bucket.remaining === 0 && bucket.resetAt > Date.now()) {
      return false;
    }

    return true;
  }

  /**
   * Clear all pending operations (for shutdown)
   */
  clearQueue(): void {
    const pending = this.queue.splice(0);
    for (const item of pending) {
      item.reject(new Error('Queue cleared - operation cancelled'));
    }
    info('Rate limit queue cleared', { cancelledOperations: pending.length });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Singleton instance
let rateLimitManager: RateLimitManager | null = null;

export function initRateLimitManager(client: Client): RateLimitManager {
  if (!rateLimitManager) {
    rateLimitManager = new RateLimitManager(client);
    info('Rate limit manager initialized');
  }
  return rateLimitManager;
}

export function getRateLimitManager(): RateLimitManager | null {
  return rateLimitManager;
}
