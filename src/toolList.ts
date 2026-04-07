export const toolList = [
  // [M1] Health Status Tool
  {
    name: "discord_get_health_status",
    description: "Get comprehensive health and status information about the Discord bot including uptime, cache stats, rate limit status, and memory usage",
    inputSchema: {
      type: "object",
      properties: {},
      required: []
    }
  },
  // [M2] Edit Message Tool
  {
    name: "discord_edit_message",
    description: "Edit an existing message sent by the bot. Can modify content and suppress embeds.",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel containing the message" },
        messageId: { type: "string", description: "ID of the message to edit" },
        content: { type: "string", description: "New message content (1-2000 characters)" },
        suppressEmbeds: { type: "boolean", description: "Whether to suppress embeds in the message" }
      },
      required: ["channelId", "messageId"]
    }
  },
  {
    name: "discord_create_category",
    description: "Creates a new category in a Discord server.",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string" },
        name: { type: "string" },
        position: { type: "number" },
        reason: { type: "string" }
      },
      required: ["guildId", "name"]
    }
  },
  {
    name: "discord_edit_category",
    description: "Edits an existing Discord category (name and position).",
    inputSchema: {
      type: "object",
      properties: {
        categoryId: { type: "string" },
        name: { type: "string" },
        position: { type: "number" },
        reason: { type: "string" }
      },
      required: ["categoryId"]
    }
  },
  {
    name: "discord_delete_category",
    description: "Deletes a Discord category by ID.",
    inputSchema: {
      type: "object",
      properties: {
        categoryId: { type: "string" },
        reason: { type: "string" }
      },
      required: ["categoryId"]
    }
  },
  {
    name: "discord_login",
    description: "Logs in to Discord using the configured token",
    inputSchema: {
      type: "object",
      properties: {
        token: { type: "string" }
      },
      required: []
    }
  },
  {
    name: "discord_send",
    description: "Sends a message to a specified Discord text channel. Optionally reply to another message by providing its message ID.",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        message: { type: "string" },
        replyToMessageId: { type: "string" }
      },
      required: ["channelId", "message"]
    }
  },
  {
    name: "discord_get_forum_channels",
    description: "Lists all forum channels in a specified Discord server (guild)",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_create_forum_post",
    description: "Creates a new post in a Discord forum channel with optional tags",
    inputSchema: {
      type: "object",
      properties: {
        forumChannelId: { type: "string" },
        title: { type: "string" },
        content: { type: "string" },
        tags: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["forumChannelId", "title", "content"]
    }
  },
  {
    name: "discord_get_forum_post",
    description: "Retrieves details about a forum post including its messages",
    inputSchema: {
      type: "object",
      properties: {
        threadId: { type: "string" }
      },
      required: ["threadId"]
    }
  },
  {
    name: "discord_reply_to_forum",
    description: "Adds a reply to an existing forum post or thread",
    inputSchema: {
      type: "object",
      properties: {
        threadId: { type: "string" },
        message: { type: "string" }
      },
      required: ["threadId", "message"]
    }
  },
  {
    name: "discord_create_text_channel",
    description: "Creates a new text channel in a Discord server with an optional topic",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string" },
        channelName: { type: "string" },
        topic: { type: "string" }
      },
      required: ["guildId", "channelName"]
    }
  },
  {
    name: "discord_delete_channel",
    description: "Deletes a Discord channel with an optional reason",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        reason: { type: "string" }
      },
      required: ["channelId"]
    }
  },
  {
    name: "discord_edit_channel",
    description: "Edits a Discord channel - move to category, rename, change topic, or reposition",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel to edit" },
        parentId: { type: "string", description: "Category ID to move channel to (null to remove from category)" },
        name: { type: "string", description: "New channel name" },
        topic: { type: "string", description: "New channel topic" },
        position: { type: "number", description: "New channel position" },
        lockPermissions: { type: "boolean", description: "Whether to sync permissions with parent category (default: false)" },
        reason: { type: "string", description: "Reason for the edit (shown in audit log)" }
      },
      required: ["channelId"]
    }
  },
  {
    name: "discord_read_messages",
    description: "Retrieves messages from a Discord text channel with a configurable limit",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        limit: {
          type: "number",
          minimum: 1,
          maximum: 100,
          default: 50
        }
      },
      required: ["channelId"]
    }
  },
  {
    name: "discord_get_server_info",
    description: "Retrieves detailed information about a Discord server including channels and member count",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_add_reaction",
    description: "Adds an emoji reaction to a specific Discord message",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        messageId: { type: "string" },
        emoji: { type: "string" }
      },
      required: ["channelId", "messageId", "emoji"]
    }
  },
  {
    name: "discord_add_multiple_reactions",
    description: "Adds multiple emoji reactions to a Discord message at once",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        messageId: { type: "string" },
        emojis: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["channelId", "messageId", "emojis"]
    }
  },
  {
    name: "discord_remove_reaction",
    description: "Removes a specific emoji reaction from a Discord message",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        messageId: { type: "string" },
        emoji: { type: "string" },
        userId: { type: "string" }
      },
      required: ["channelId", "messageId", "emoji"]
    }
  },
  {
    name: "discord_delete_forum_post",
    description: "Deletes a forum post or thread with an optional reason",
    inputSchema: {
      type: "object",
      properties: {
        threadId: { type: "string" },
        reason: { type: "string" }
      },
      required: ["threadId"]
    }
  },
  {
    name: "discord_delete_message",
    description: "Deletes a specific message from a Discord text channel",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        messageId: { type: "string" },
        reason: { type: "string" }
      },
      required: ["channelId", "messageId"]
    }
  },
  {
    name: "discord_create_webhook",
    description: "Creates a new webhook for a Discord channel",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string" },
        name: { type: "string" },
        avatar: { type: "string" },
        reason: { type: "string" }
      },
      required: ["channelId", "name"]
    }
  },
  {
    name: "discord_send_webhook_message",
    description: "Sends a message to a Discord channel using a webhook",
    inputSchema: {
      type: "object",
      properties: {
        webhookId: { type: "string" },
        webhookToken: { type: "string" },
        content: { type: "string" },
        username: { type: "string" },
        avatarURL: { type: "string" },
        threadId: { type: "string" }
      },
      required: ["webhookId", "webhookToken", "content"]
    }
  },
  {
    name: "discord_edit_webhook",
    description: "Edits an existing webhook for a Discord channel",
    inputSchema: {
      type: "object",
      properties: {
        webhookId: { type: "string" },
        webhookToken: { type: "string" },
        name: { type: "string" },
        avatar: { type: "string" },
        channelId: { type: "string" },
        reason: { type: "string" }
      },
      required: ["webhookId"]
    }
  },
  {
    name: "discord_delete_webhook",
    description: "Deletes an existing webhook for a Discord channel",
    inputSchema: {
      type: "object",
      properties: {
        webhookId: { type: "string" },
        webhookToken: { type: "string" },
        reason: { type: "string" }
      },
      required: ["webhookId"]
    }
  },
  {
    name: "discord_list_servers",
    description: "Lists all Discord servers the bot is a member of",
    inputSchema: {
      type: "object",
      properties: {},
      required: []
    }
  },
  {
    name: "discord_search_messages",
    description: "Searches for messages in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "The ID of the Discord server (guild) to search within" },
        content: { type: "string", description: "Search for messages containing specific text" },
        authorId: { type: "string", description: "Filter messages by a specific user ID" },
        mentions: { type: "string", description: "Filter messages that mention a specific user ID" },
        has: { type: "string", description: "Filter messages that contain specific content types (e.g., link, embed, file, poll, image, video, sound, sticker, snapshot)", enum: ["link", "embed", "file", "poll", "image", "video", "sound", "sticker", "snapshot"] },
        maxId: { type: "string", description: "Filter messages with IDs less than this value (messages before this ID)" },
        minId: { type: "string", description: "Filter messages with IDs greater than this value (messages after this ID)" },
        channelId: { type: "string", description: "Filter messages within a specific channel ID" },
        pinned: { type: "boolean", description: "Filter messages based on whether they are pinned" },
        authorType: { type: "string", description: "Filter messages by author type (user, bot, webhook)", enum: ["user", "bot", "webhook"] },
        sortBy: { type: "string", description: "Sort results by 'timestamp' or 'relevance'", enum: ["timestamp", "relevance"] },
        sortOrder: { type: "string", description: "Sort order: 'desc' for descending or 'asc' for ascending", enum: ["desc", "asc"] },
        limit: { type: "number", description: "Maximum number of messages to return (default 25, max 100)" },
        offset: { type: "number", description: "Number of messages to skip (for pagination)" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_deploy_commands",
    description: "Deploy Discord slash commands to make them available in servers. Use guildId for instant deployment to a specific server (recommended for testing), or omit for global deployment (takes up to 1 hour).",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "Optional guild ID for instant deployment to a specific server" },
        clientId: { type: "string", description: "Optional Discord Application Client ID (uses DISCORD_CLIENT_ID env var if not provided)" }
      },
      required: []
    }
  },
  // Moderation tools
  {
    name: "discord_kick_member",
    description: "Kick a member from a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to kick" },
        reason: { type: "string", description: "Reason for the kick (shown in audit log)" }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_ban_user",
    description: "Ban a user from a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to ban" },
        reason: { type: "string", description: "Reason for the ban (shown in audit log)" },
        deleteMessageDays: { type: "number", description: "Number of days of messages to delete (0-7)", minimum: 0, maximum: 7 }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_unban_user",
    description: "Unban a user from a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to unban" },
        reason: { type: "string", description: "Reason for the unban (shown in audit log)" }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_timeout_member",
    description: "Timeout (mute) a member in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to timeout" },
        durationMinutes: { type: "number", description: "Duration of timeout in minutes (1-40320, max 28 days)", minimum: 1, maximum: 40320 },
        reason: { type: "string", description: "Reason for the timeout (shown in audit log)" }
      },
      required: ["guildId", "userId", "durationMinutes"]
    }
  },
  {
    name: "discord_remove_timeout",
    description: "Remove timeout from a member in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to remove timeout from" },
        reason: { type: "string", description: "Reason for removing the timeout (shown in audit log)" }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_list_bans",
    description: "List all banned users in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        limit: { type: "number", description: "Maximum number of bans to return (1-1000)", minimum: 1, maximum: 1000 }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_warn_user",
    description: "Send a warning to a user via DM and optionally log to a channel",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to warn" },
        reason: { type: "string", description: "Reason for the warning" },
        channelId: { type: "string", description: "Optional channel ID to log the warning" }
      },
      required: ["guildId", "userId", "reason"]
    }
  },
  // Audit log tools
  {
    name: "discord_get_audit_logs",
    description: "Retrieve audit logs from a Discord server. Can filter by action type, user, or time range.",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        limit: { type: "number", description: "Number of entries to retrieve (1-100)", minimum: 1, maximum: 100 },
        type: { type: "number", description: "Audit log event type number (see Discord API docs)" },
        userId: { type: "string", description: "Filter by user who performed the action" },
        before: { type: "string", description: "Audit log entry ID to get entries before" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_get_moderation_logs",
    description: "Get moderation-specific audit logs (kicks, bans, unbans) from a server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        limit: { type: "number", description: "Number of entries per category (1-100)", minimum: 1, maximum: 100 }
      },
      required: ["guildId"]
    }
  },
  // Voice channel tools
  {
    name: "discord_create_voice_channel",
    description: "Create a voice channel in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        name: { type: "string", description: "Name of the voice channel" },
        categoryId: { type: "string", description: "Optional category ID to create the channel in" },
        userLimit: { type: "number", description: "User limit (0-99, 0 = unlimited)", minimum: 0, maximum: 99 },
        bitrate: { type: "number", description: "Bitrate in bits per second (8000-384000)", minimum: 8000, maximum: 384000 },
        reason: { type: "string", description: "Reason for creating the channel (shown in audit log)" }
      },
      required: ["guildId", "name"]
    }
  },
  {
    name: "discord_edit_voice_channel",
    description: "Edit a voice channel's settings (name, user limit, bitrate, category)",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the voice channel to edit" },
        name: { type: "string", description: "New name for the channel" },
        userLimit: { type: "number", description: "User limit (0-99, 0 = unlimited)", minimum: 0, maximum: 99 },
        bitrate: { type: "number", description: "Bitrate in bits per second (8000-384000)", minimum: 8000, maximum: 384000 },
        categoryId: { type: "string", description: "Category ID to move the channel to" },
        reason: { type: "string", description: "Reason for the edit (shown in audit log)" }
      },
      required: ["channelId"]
    }
  },
  {
    name: "discord_move_member",
    description: "Move a member to a different voice channel or disconnect them",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user to move" },
        channelId: { type: "string", description: "ID of the target voice channel (null to disconnect)" },
        reason: { type: "string", description: "Reason for the move (shown in audit log)" }
      },
      required: ["guildId", "userId", "channelId"]
    }
  },
  {
    name: "discord_set_voice_state",
    description: "Set a member's voice state (server mute/deafen)",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user" },
        mute: { type: "boolean", description: "Server mute the user" },
        deaf: { type: "boolean", description: "Server deafen the user" },
        reason: { type: "string", description: "Reason for the change (shown in audit log)" }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_get_voice_state",
    description: "Get voice state information for a guild or specific channel",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        channelId: { type: "string", description: "Optional: specific voice channel ID to get state for" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_disconnect_all",
    description: "Disconnect all members from a voice channel",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        channelId: { type: "string", description: "ID of the voice channel" },
        reason: { type: "string", description: "Reason for the disconnection (shown in audit log)" }
      },
      required: ["guildId", "channelId"]
    }
  },
  // Role management tools
  {
    name: "discord_list_roles",
    description: "List all roles in a Discord server, sorted by position",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_get_role",
    description: "Get detailed information about a specific role, including its members",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        roleId: { type: "string", description: "ID of the role" }
      },
      required: ["guildId", "roleId"]
    }
  },
  {
    name: "discord_create_role",
    description: "Create a new role in a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        name: { type: "string", description: "Name of the role" },
        color: { type: "string", description: "Hex color code (e.g., '#FF0000')" },
        hoist: { type: "boolean", description: "Whether to display the role separately in member list" },
        mentionable: { type: "boolean", description: "Whether the role can be mentioned" },
        permissions: { type: "array", items: { type: "string" }, description: "Array of permission names (e.g., ['SEND_MESSAGES', 'MANAGE_MESSAGES'])" },
        reason: { type: "string", description: "Reason for creating the role (shown in audit log)" }
      },
      required: ["guildId", "name"]
    }
  },
  {
    name: "discord_edit_role",
    description: "Edit an existing role's properties",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        roleId: { type: "string", description: "ID of the role to edit" },
        name: { type: "string", description: "New name for the role" },
        color: { type: "string", description: "New hex color code" },
        hoist: { type: "boolean", description: "Whether to display the role separately" },
        mentionable: { type: "boolean", description: "Whether the role can be mentioned" },
        permissions: { type: "array", items: { type: "string" }, description: "Array of permission names" },
        position: { type: "number", description: "New position in the role hierarchy" },
        reason: { type: "string", description: "Reason for editing the role (shown in audit log)" }
      },
      required: ["guildId", "roleId"]
    }
  },
  {
    name: "discord_delete_role",
    description: "Delete a role from a Discord server",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        roleId: { type: "string", description: "ID of the role to delete" },
        reason: { type: "string", description: "Reason for deleting the role (shown in audit log)" }
      },
      required: ["guildId", "roleId"]
    }
  },
  {
    name: "discord_assign_role",
    description: "Assign a role to a member",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user" },
        roleId: { type: "string", description: "ID of the role to assign" },
        reason: { type: "string", description: "Reason for assigning the role (shown in audit log)" }
      },
      required: ["guildId", "userId", "roleId"]
    }
  },
  {
    name: "discord_remove_role",
    description: "Remove a role from a member",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user" },
        roleId: { type: "string", description: "ID of the role to remove" },
        reason: { type: "string", description: "Reason for removing the role (shown in audit log)" }
      },
      required: ["guildId", "userId", "roleId"]
    }
  },
  {
    name: "discord_get_member_roles",
    description: "Get all roles for a specific member",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        userId: { type: "string", description: "ID of the user" }
      },
      required: ["guildId", "userId"]
    }
  },
  {
    name: "discord_get_role_members",
    description: "Get all members who have a specific role",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        roleId: { type: "string", description: "ID of the role" }
      },
      required: ["guildId", "roleId"]
    }
  },
  {
    name: "discord_bulk_assign_role",
    description: "Assign a role to multiple members at once",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" },
        roleId: { type: "string", description: "ID of the role to assign" },
        userIds: { type: "array", items: { type: "string" }, description: "Array of user IDs to assign the role to" },
        reason: { type: "string", description: "Reason for the bulk assignment (shown in audit log)" }
      },
      required: ["guildId", "roleId", "userIds"]
    }
  },
  // Webhook listing tools
  {
    name: "discord_list_guild_webhooks",
    description: "List all webhooks in a Discord server, grouped by channel",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "ID of the guild" }
      },
      required: ["guildId"]
    }
  },
  {
    name: "discord_list_channel_webhooks",
    description: "List all webhooks in a specific channel",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel" }
      },
      required: ["channelId"]
    }
  },
  {
    name: "discord_get_webhook",
    description: "Get detailed information about a specific webhook",
    inputSchema: {
      type: "object",
      properties: {
        webhookId: { type: "string", description: "ID of the webhook" },
        webhookToken: { type: "string", description: "Optional webhook token for full access" }
      },
      required: ["webhookId"]
    }
  },
  // Scheduled message tools
  {
    name: "discord_schedule_message",
    description: "Schedule a text message to be sent to a channel after a delay",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel to send to" },
        message: { type: "string", description: "Message content to send" },
        delayMinutes: { type: "number", description: "Delay in minutes before sending (1-10080, max 7 days)", minimum: 1, maximum: 10080 },
        reason: { type: "string", description: "Optional reason for scheduling (for logging)" }
      },
      required: ["channelId", "message", "delayMinutes"]
    }
  },
  {
    name: "discord_schedule_announcement",
    description: "Schedule an announcement with embed formatting to be sent after a delay",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel to send to" },
        title: { type: "string", description: "Title of the announcement embed" },
        content: { type: "string", description: "Content/body of the announcement" },
        color: { type: "string", description: "Hex color for the embed (e.g., '#FF0000')" },
        delayMinutes: { type: "number", description: "Delay in minutes before sending (1-10080)", minimum: 1, maximum: 10080 },
        mentionRole: { type: "string", description: "Role ID to mention when announcing" },
        mentionEveryone: { type: "boolean", description: "Whether to @everyone (use with caution)" },
        reason: { type: "string", description: "Optional reason for scheduling" }
      },
      required: ["channelId", "title", "content", "delayMinutes"]
    }
  },
  {
    name: "discord_cancel_scheduled",
    description: "Cancel a scheduled message or announcement before it's sent",
    inputSchema: {
      type: "object",
      properties: {
        scheduleId: { type: "string", description: "ID of the scheduled message to cancel" }
      },
      required: ["scheduleId"]
    }
  },
  {
    name: "discord_list_scheduled",
    description: "List all scheduled messages, optionally filtered by channel",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "Optional channel ID to filter by" },
        limit: { type: "number", description: "Maximum number of results (1-100)", minimum: 1, maximum: 100 }
      },
      required: []
    }
  },
  // [C1] Message Components — Buttons
  {
    name: "discord_send_buttons",
    description: "Send a message with interactive button components. Returns the message ID for use with discord_await_interaction. Buttons are split into ActionRows (max 5 per row, max 25 total).",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel to send to" },
        content: { type: "string", description: "Message text content (1-2000 chars)" },
        buttons: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string", description: "Button text label (1-80 chars)" },
              customId: { type: "string", description: "Unique identifier returned on click (1-100 chars)" },
              style: { type: "string", enum: ["primary", "secondary", "success", "danger", "link"], description: "Button style (default: primary). Link buttons require url instead of customId." },
              emoji: { type: "string", description: "Optional emoji to display on button" },
              url: { type: "string", description: "URL for link-style buttons only" },
              disabled: { type: "boolean", description: "Whether the button is disabled" }
            },
            required: ["label", "customId"]
          },
          description: "Array of buttons (1-25)"
        },
        replyToMessageId: { type: "string", description: "Optional message ID to reply to" }
      },
      required: ["channelId", "content", "buttons"]
    }
  },
  // [C2] Message Components — Select Menu
  {
    name: "discord_send_select_menu",
    description: "Send a message with an interactive dropdown select menu. Returns the message ID for use with discord_await_interaction.",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel to send to" },
        content: { type: "string", description: "Message text content (1-2000 chars)" },
        customId: { type: "string", description: "Unique identifier for the select menu (1-100 chars)" },
        placeholder: { type: "string", description: "Placeholder text when nothing is selected (max 150 chars)" },
        options: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string", description: "Option display text" },
              value: { type: "string", description: "Value returned when selected" },
              description: { type: "string", description: "Optional description under the label" },
              emoji: { type: "string", description: "Optional emoji before the label" },
              default: { type: "boolean", description: "Whether this option is pre-selected" }
            },
            required: ["label", "value"]
          },
          description: "Dropdown options (1-25)"
        },
        minValues: { type: "number", description: "Minimum selections required (0-25)" },
        maxValues: { type: "number", description: "Maximum selections allowed (1-25)" },
        replyToMessageId: { type: "string", description: "Optional message ID to reply to" }
      },
      required: ["channelId", "content", "customId", "options"]
    }
  },
  // [C3] Await Interaction
  {
    name: "discord_await_interaction",
    description: "Wait for a user to click a button or select a menu option on a message. Blocks until interaction received or timeout. Returns the custom_id, user info, and selected values.",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel containing the message" },
        messageId: { type: "string", description: "ID of the message with components to watch" },
        timeoutSeconds: { type: "number", description: "Seconds to wait before timeout (1-300, default: 60)", minimum: 1, maximum: 300 },
        customIds: { type: "array", items: { type: "string" }, description: "Optional: only listen for these specific custom_ids" }
      },
      required: ["channelId", "messageId"]
    }
  },
  // [C4] Update Message with Components
  {
    name: "discord_update_message",
    description: "Update a message's content and/or components. Use to disable buttons after click, change labels, or remove components entirely.",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of the channel containing the message" },
        messageId: { type: "string", description: "ID of the message to update" },
        content: { type: "string", description: "New message content (1-2000 chars)" },
        buttons: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              customId: { type: "string" },
              style: { type: "string", enum: ["primary", "secondary", "success", "danger", "link"] },
              emoji: { type: "string" },
              url: { type: "string" },
              disabled: { type: "boolean" }
            },
            required: ["label", "customId"]
          },
          description: "New button components (replaces existing)"
        },
        removeComponents: { type: "boolean", description: "Set true to remove all components from the message" }
      },
      required: ["channelId", "messageId"]
    }
  },
  // [O1] OAuth2 — Generate Authorization URL
  {
    name: "discord_oauth_url",
    description: "Generate a Discord OAuth2 authorization URL for user login. Returns a URL the user can visit to authorize your app.",
    inputSchema: {
      type: "object",
      properties: {
        clientId: { type: "string", description: "Discord Application Client ID (uses DISCORD_CLIENT_ID env if not provided)" },
        redirectUri: { type: "string", description: "Redirect URI registered in Discord Developer Portal" },
        scopes: { type: "array", items: { type: "string" }, description: "OAuth2 scopes (default: ['identify']). Common: identify, email, guilds, guilds.join" },
        state: { type: "string", description: "Optional state parameter for CSRF protection" }
      },
      required: ["redirectUri"]
    }
  },
  // [O2] OAuth2 — Exchange Code for Token
  {
    name: "discord_oauth_callback",
    description: "Exchange an OAuth2 authorization code for access and refresh tokens. Call after user authorizes via the OAuth URL.",
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Authorization code from the callback URL" },
        clientId: { type: "string", description: "Discord Application Client ID (uses DISCORD_CLIENT_ID env if not provided)" },
        clientSecret: { type: "string", description: "Discord Application Client Secret (uses DISCORD_CLIENT_SECRET env if not provided)" },
        redirectUri: { type: "string", description: "Same redirect URI used in the authorization URL" }
      },
      required: ["code", "redirectUri"]
    }
  },
  // [O3] OAuth2 — Get Authenticated User
  {
    name: "discord_get_user",
    description: "Get Discord user information using an OAuth2 access token. Returns user ID, username, avatar, discriminator, etc.",
    inputSchema: {
      type: "object",
      properties: {
        accessToken: { type: "string", description: "OAuth2 access token obtained from discord_oauth_callback" }
      },
      required: ["accessToken"]
    }
  },
  // [A1] Analytics Infrastructure
  {
    name: "discord_initialize_analytics",
    description: "Initialize analytics infrastructure by creating #server-stats channel and webhook in specified category",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "Guild ID where analytics should be set up" },
        categoryId: { type: "string", description: "Category ID to create #server-stats channel in" }
      },
      required: ["guildId", "categoryId"]
    }
  },
  // [A2] Analyze Server Metrics
  {
    name: "discord_analyze_server_metrics",
    description: "Analyze server-wide message activity, active members, and engagement over specified days",
    inputSchema: {
      type: "object",
      properties: {
        guildId: { type: "string", description: "Guild ID to analyze" },
        daysBack: { type: "number", description: "Number of days to look back (default 7)", minimum: 1, maximum: 365 }
      },
      required: ["guildId"]
    }
  },
  // [A3] Analyze Channel Metrics
  {
    name: "discord_analyze_channel_metrics",
    description: "Analyze metrics for a specific channel including messages, authors, reactions, and replies",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "Channel ID to analyze" },
        daysBack: { type: "number", description: "Number of days to look back (default 7)", minimum: 1, maximum: 365 }
      },
      required: ["channelId"]
    }
  },
  // [A4] Post Analytics Report
  {
    name: "discord_post_analytics_report",
    description: "Post a formatted analytics report to the #server-stats channel via webhook",
    inputSchema: {
      type: "object",
      properties: {
        webhookUrl: { type: "string", description: "Webhook URL for #server-stats channel" },
        weekNumber: { type: "number", description: "Week number for the report" },
        totalMessages: { type: "number", description: "Total messages in reporting period" },
        activeMembers: { type: "number", description: "Number of active members" },
        topChannels: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              count: { type: "number" }
            }
          },
          description: "Top channels with message counts"
        }
      },
      required: ["webhookUrl", "weekNumber", "totalMessages", "activeMembers", "topChannels"]
    }
  },
  // [A5] Cleanup Analytics Data
  {
    name: "discord_cleanup_analytics_data",
    description: "Remove old analytics messages from #server-stats channel (older than specified days)",
    inputSchema: {
      type: "object",
      properties: {
        channelId: { type: "string", description: "ID of #server-stats channel" },
        daysOld: { type: "number", description: "Delete messages older than this many days (default 30)", minimum: 7, maximum: 365 }
      },
      required: ["channelId"]
    }
  }
]; 