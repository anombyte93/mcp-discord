import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { info, error as logError, warn } from '../logger.js';
import { TextChannel, NewsChannel, ThreadChannel, Client } from 'discord.js';
import { formatErrorResponse } from '../errors.js';
import {
  saveScheduledMessages,
  loadScheduledMessages,
  PersistedScheduledMessage,
  getScheduledStorePath
} from '../scheduledStore.js';

// Schema validation
const scheduleMessageSchema = z.object({
  channelId: z.string(),
  message: z.string(),
  delayMinutes: z.number().min(1).max(10080), // Max 7 days
  reason: z.string().optional()
});

const scheduleAnnouncementSchema = z.object({
  channelId: z.string(),
  title: z.string(),
  content: z.string(),
  color: z.string().optional(), // Hex color for embed
  delayMinutes: z.number().min(1).max(10080),
  mentionRole: z.string().optional(), // Role ID to mention
  mentionEveryone: z.boolean().optional(),
  reason: z.string().optional()
});

const cancelScheduledSchema = z.object({
  scheduleId: z.string()
});

const listScheduledSchema = z.object({
  channelId: z.string().optional(),
  limit: z.number().min(1).max(100).optional()
});

interface ScheduledMessage {
  id: string;
  channelId: string;
  message?: string;
  announcement?: {
    title: string;
    content: string;
    color?: number;
    mentionRole?: string;
    mentionEveryone?: boolean;
  };
  scheduledFor: Date;
  createdAt: Date;
  reason?: string;
  timeout?: NodeJS.Timeout;
}

const scheduledMessages = new Map<string, ScheduledMessage>();

function generateId(): string {
  return `sched_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function toPersisted(entry: ScheduledMessage): PersistedScheduledMessage {
  return {
    id: entry.id,
    channelId: entry.channelId,
    message: entry.message,
    announcement: entry.announcement,
    scheduledFor: entry.scheduledFor.toISOString(),
    createdAt: entry.createdAt.toISOString(),
    reason: entry.reason
  };
}

async function persistStore(): Promise<void> {
  await saveScheduledMessages(
    Array.from(scheduledMessages.values()).map(toPersisted)
  );
}

async function deliverScheduled(entry: ScheduledMessage, client: Client): Promise<void> {
  try {
    const targetChannel = await client.channels.fetch(entry.channelId);
    if (!targetChannel || !targetChannel.isTextBased()) {
      logError(`Scheduled target channel ${entry.channelId} unavailable`, { scheduleId: entry.id });
      return;
    }

    const textChannel = targetChannel as TextChannel | NewsChannel | ThreadChannel;

    if (entry.message) {
      await textChannel.send(entry.message);
      info(`Scheduled message ${entry.id} sent successfully`, {
        channelId: entry.channelId,
        scheduleId: entry.id
      });
      return;
    }

    if (entry.announcement) {
      const { title, content, color, mentionRole, mentionEveryone } = entry.announcement;
      let messageContent = '';
      if (mentionEveryone) {
        messageContent = '@everyone ';
      } else if (mentionRole) {
        messageContent = `<@&${mentionRole}> `;
      }

      await textChannel.send({
        content: messageContent || undefined,
        embeds: [{
          title,
          description: content,
          color: color ?? 0x5865F2,
          timestamp: new Date().toISOString(),
          footer: {
            text: 'Scheduled Announcement'
          }
        }]
      });

      info(`Scheduled announcement ${entry.id} sent successfully`, {
        channelId: entry.channelId,
        scheduleId: entry.id,
        title
      });
    }
  } catch (err) {
    logError(`Failed to send scheduled message ${entry.id}: ${err}`);
  }
}

function scheduleDelivery(entry: ScheduledMessage, client: Client): NodeJS.Timeout {
  const delay = Math.max(0, entry.scheduledFor.getTime() - Date.now());
  return setTimeout(async () => {
    try {
      await deliverScheduled(entry, client);
    } finally {
      scheduledMessages.delete(entry.id);
      await persistStore().catch(() => {
        // Errors already logged in saveScheduledMessages
      });
    }
  }, delay);
}

async function addScheduled(entry: ScheduledMessage, client: Client): Promise<void> {
  entry.timeout = scheduleDelivery(entry, client);
  scheduledMessages.set(entry.id, entry);
  await persistStore();
}

/**
 * Schedule a simple text message
 */
export async function scheduleMessageHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, message, delayMinutes, reason } = scheduleMessageSchema.parse(args);
    const { client } = ctx;

    const channel = await client.channels.fetch(channelId);
    if (!channel) {
      return {
        content: [{ type: 'text', text: `Channel ${channelId} not found` }],
        isError: true
      };
    }

    if (!channel.isTextBased()) {
      return {
        content: [{ type: 'text', text: `Channel ${channelId} is not a text channel` }],
        isError: true
      };
    }

    const id = generateId();
    const scheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);

    const scheduled: ScheduledMessage = {
      id,
      channelId,
      message,
      scheduledFor,
      createdAt: new Date(),
      reason
    };

    await addScheduled(scheduled, client);

    info(`Scheduled message ${id} for ${scheduledFor.toISOString()}`, {
      channelId,
      delayMinutes,
      scheduleId: id
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          scheduleId: id,
          channelId,
          scheduledFor: scheduledFor.toISOString(),
          delayMinutes,
          message: message.slice(0, 100) + (message.length > 100 ? '...' : '')
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Schedule an announcement with embed
 */
export async function scheduleAnnouncementHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, title, content, color, delayMinutes, mentionRole, mentionEveryone, reason } =
      scheduleAnnouncementSchema.parse(args);
    const { client } = ctx;

    const channel = await client.channels.fetch(channelId);
    if (!channel) {
      return {
        content: [{ type: 'text', text: `Channel ${channelId} not found` }],
        isError: true
      };
    }

    if (!channel.isTextBased()) {
      return {
        content: [{ type: 'text', text: `Channel ${channelId} is not a text channel` }],
        isError: true
      };
    }

    const id = generateId();
    const scheduledFor = new Date(Date.now() + delayMinutes * 60 * 1000);

    let embedColor: number | undefined;
    if (color) {
      embedColor = parseInt(color.startsWith('#') ? color.slice(1) : color, 16);
    }

    const scheduled: ScheduledMessage = {
      id,
      channelId,
      announcement: {
        title,
        content,
        color: embedColor,
        mentionRole,
        mentionEveryone
      },
      scheduledFor,
      createdAt: new Date(),
      reason
    };

    await addScheduled(scheduled, client);

    info(`Scheduled announcement ${id} for ${scheduledFor.toISOString()}`, {
      channelId,
      delayMinutes,
      scheduleId: id,
      title
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          scheduleId: id,
          channelId,
          scheduledFor: scheduledFor.toISOString(),
          delayMinutes,
          announcement: {
            title,
            contentPreview: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
            hasMention: !!mentionRole || !!mentionEveryone
          }
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * Cancel a scheduled message
 */
export async function cancelScheduledHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { scheduleId } = cancelScheduledSchema.parse(args);

    const scheduled = scheduledMessages.get(scheduleId);
    if (!scheduled) {
      return {
        content: [{
          type: 'text',
          text: `Scheduled message ${scheduleId} not found. It may have already been sent or cancelled.`
        }],
        isError: true
      };
    }

    if (scheduled.timeout) {
      clearTimeout(scheduled.timeout);
    }
    scheduledMessages.delete(scheduleId);
    await persistStore();

    info(`Cancelled scheduled message ${scheduleId}`, {
      scheduleId,
      channelId: scheduled.channelId,
      wasScheduledFor: scheduled.scheduledFor.toISOString()
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          scheduleId,
          channelId: scheduled.channelId,
          wasScheduledFor: scheduled.scheduledFor.toISOString(),
          type: scheduled.message ? 'message' : 'announcement'
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

/**
 * List scheduled messages
 */
export async function listScheduledHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  try {
    const { channelId, limit = 50 } = listScheduledSchema.parse(args);

    let scheduled = Array.from(scheduledMessages.values());

    if (channelId) {
      scheduled = scheduled.filter(s => s.channelId === channelId);
    }

    scheduled.sort((a, b) => a.scheduledFor.getTime() - b.scheduledFor.getTime());
    scheduled = scheduled.slice(0, limit);

    const formattedScheduled = scheduled.map(s => ({
      scheduleId: s.id,
      channelId: s.channelId,
      type: s.message ? 'message' : 'announcement',
      scheduledFor: s.scheduledFor.toISOString(),
      createdAt: s.createdAt.toISOString(),
      reason: s.reason,
      preview: s.message
        ? s.message.slice(0, 50) + (s.message.length > 50 ? '...' : '')
        : s.announcement?.title,
      minutesUntilSend: Math.max(0, Math.round((s.scheduledFor.getTime() - Date.now()) / 60000))
    }));

    info(`Listed ${formattedScheduled.length} scheduled messages`, {
      channelId: channelId || 'all',
      count: formattedScheduled.length
    });

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          total: scheduledMessages.size,
          filtered: formattedScheduled.length,
          channelFilter: channelId || null,
          scheduled: formattedScheduled,
          persistence: {
            path: getScheduledStorePath(),
            durable: true
          }
        }, null, 2)
      }]
    };
  } catch (err) {
    return formatErrorResponse(err);
  }
}

export async function restoreScheduledMessages(client: Client): Promise<number> {
  const persisted = await loadScheduledMessages();
  let restored = 0;

  for (const entry of persisted) {
    const scheduledFor = new Date(entry.scheduledFor);
    const createdAt = new Date(entry.createdAt);

    if (Number.isNaN(scheduledFor.getTime()) || Number.isNaN(createdAt.getTime())) {
      warn('Skipping invalid persisted schedule entry', { scheduleId: entry.id });
      continue;
    }

    const scheduled: ScheduledMessage = {
      id: entry.id,
      channelId: entry.channelId,
      message: entry.message,
      announcement: entry.announcement,
      scheduledFor,
      createdAt,
      reason: entry.reason
    };

    scheduled.timeout = scheduleDelivery(scheduled, client);
    scheduledMessages.set(scheduled.id, scheduled);
    restored++;
  }

  if (restored > 0) {
    info(`Restored ${restored} scheduled message(s) from disk`, {
      store: getScheduledStorePath()
    });
  }

  if (persisted.length > restored) {
    warn('Some persisted scheduled messages were skipped due to validation errors', {
      total: persisted.length,
      restored
    });
  }

  return restored;
}

/**
 * Get count of scheduled messages (for status)
 */
export function getScheduledCount(): number {
  return scheduledMessages.size;
}

/**
 * Clear all scheduled messages (for shutdown)
 */
export function clearAllScheduled(): void {
  Array.from(scheduledMessages.values()).forEach(scheduled => {
    if (scheduled.timeout) {
      clearTimeout(scheduled.timeout);
    }
  });
  scheduledMessages.clear();
  info('Cleared all scheduled messages');
}
