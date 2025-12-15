import { z } from 'zod';
import { ToolContext, ToolResponse } from './types.js';
import { AuditLogEvent, GuildAuditLogsEntry } from 'discord.js';

// Schema for audit log retrieval
const getAuditLogsSchema = z.object({
  guildId: z.string(),
  limit: z.number().min(1).max(100).optional(),
  type: z.number().optional(), // AuditLogEvent enum value
  userId: z.string().optional(), // Filter by user who performed the action
  before: z.string().optional() // Audit log entry ID to get entries before
});

// Map of common audit log types for easy reference
export const AUDIT_LOG_TYPES = {
  // Guild events
  GUILD_UPDATE: AuditLogEvent.GuildUpdate,

  // Channel events
  CHANNEL_CREATE: AuditLogEvent.ChannelCreate,
  CHANNEL_UPDATE: AuditLogEvent.ChannelUpdate,
  CHANNEL_DELETE: AuditLogEvent.ChannelDelete,

  // Member events
  MEMBER_KICK: AuditLogEvent.MemberKick,
  MEMBER_BAN_ADD: AuditLogEvent.MemberBanAdd,
  MEMBER_BAN_REMOVE: AuditLogEvent.MemberBanRemove,
  MEMBER_UPDATE: AuditLogEvent.MemberUpdate,
  MEMBER_ROLE_UPDATE: AuditLogEvent.MemberRoleUpdate,

  // Role events
  ROLE_CREATE: AuditLogEvent.RoleCreate,
  ROLE_UPDATE: AuditLogEvent.RoleUpdate,
  ROLE_DELETE: AuditLogEvent.RoleDelete,

  // Message events
  MESSAGE_DELETE: AuditLogEvent.MessageDelete,
  MESSAGE_BULK_DELETE: AuditLogEvent.MessageBulkDelete,
  MESSAGE_PIN: AuditLogEvent.MessagePin,
  MESSAGE_UNPIN: AuditLogEvent.MessageUnpin,

  // Webhook events
  WEBHOOK_CREATE: AuditLogEvent.WebhookCreate,
  WEBHOOK_UPDATE: AuditLogEvent.WebhookUpdate,
  WEBHOOK_DELETE: AuditLogEvent.WebhookDelete,

  // Invite events
  INVITE_CREATE: AuditLogEvent.InviteCreate,
  INVITE_DELETE: AuditLogEvent.InviteDelete,

  // Bot/integration events
  BOT_ADD: AuditLogEvent.BotAdd,
  INTEGRATION_CREATE: AuditLogEvent.IntegrationCreate,
  INTEGRATION_UPDATE: AuditLogEvent.IntegrationUpdate,
  INTEGRATION_DELETE: AuditLogEvent.IntegrationDelete
};

// Interface for formatted audit log entries
interface FormattedAuditLogEntry {
  id: string;
  action: string | number;
  actionType: string;
  executor: { id: string; tag: string | null } | null;
  target: { id: string; type: string } | null;
  reason: string | null;
  createdAt: string;
  changes: Array<{ key: string; old: unknown; new: unknown }>;
}

/**
 * Format an audit log entry for output
 */
function formatAuditLogEntry(entry: GuildAuditLogsEntry): FormattedAuditLogEntry {
  return {
    id: entry.id,
    action: AuditLogEvent[entry.action] || entry.action,
    actionType: entry.actionType,
    executor: entry.executor ? {
      id: entry.executor.id,
      tag: entry.executor.tag
    } : null,
    target: entry.target ? {
      id: (entry.target as any).id,
      type: entry.targetType
    } : null,
    reason: entry.reason,
    createdAt: entry.createdAt.toISOString(),
    changes: entry.changes?.map(change => ({
      key: change.key,
      old: change.old,
      new: change.new
    })) || []
  };
}

/**
 * Get audit logs from a guild
 */
export async function getAuditLogsHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, limit, type, userId, before } = getAuditLogsSchema.parse(args);
  const { client } = ctx;

  const guild = await client.guilds.fetch(guildId);

  const auditLogs = await guild.fetchAuditLogs({
    limit: limit || 50,
    type: type as AuditLogEvent | undefined,
    user: userId,
    before
  });

  const entries = auditLogs.entries.map(formatAuditLogEntry);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        guildId,
        guildName: guild.name,
        totalEntries: entries.length,
        entries,
        // Include available types for reference
        availableTypes: Object.keys(AUDIT_LOG_TYPES)
      }, null, 2)
    }]
  };
}

/**
 * Get moderation-specific audit logs (kicks, bans, timeouts)
 */
export async function getModerationLogsHandler(
  args: unknown,
  ctx: ToolContext
): Promise<ToolResponse> {
  const { guildId, limit } = z.object({
    guildId: z.string(),
    limit: z.number().min(1).max(100).optional()
  }).parse(args);

  const { client } = ctx;
  const guild = await client.guilds.fetch(guildId);

  // Fetch multiple types of moderation logs
  const [kicks, bans, unbans] = await Promise.all([
    guild.fetchAuditLogs({ limit: limit || 25, type: AuditLogEvent.MemberKick }),
    guild.fetchAuditLogs({ limit: limit || 25, type: AuditLogEvent.MemberBanAdd }),
    guild.fetchAuditLogs({ limit: limit || 25, type: AuditLogEvent.MemberBanRemove })
  ]);

  const allEntries = [
    ...kicks.entries.map(e => ({ ...formatAuditLogEntry(e), category: 'kick' })),
    ...bans.entries.map(e => ({ ...formatAuditLogEntry(e), category: 'ban' })),
    ...unbans.entries.map(e => ({ ...formatAuditLogEntry(e), category: 'unban' }))
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        guildId,
        guildName: guild.name,
        totalEntries: allEntries.length,
        summary: {
          kicks: kicks.entries.size,
          bans: bans.entries.size,
          unbans: unbans.entries.size
        },
        entries: allEntries.slice(0, limit || 50)
      }, null, 2)
    }]
  };
}
