import { z } from "zod";
import { ToolContext, ToolResponse } from "./types.js";
import {
  CreateWebhookSchema,
  SendWebhookMessageSchema,
  EditWebhookSchema,
  DeleteWebhookSchema
} from "../schemas.js";
import { handleDiscordError } from "../errorHandler.js";
import { info } from "../logger.js";
import { ChannelType, Webhook, TextChannel, NewsChannel, ForumChannel, VoiceChannel } from "discord.js";

// Validation schemas for new handlers
const listGuildWebhooksSchema = z.object({
  guildId: z.string()
});

const listChannelWebhooksSchema = z.object({
  channelId: z.string()
});

const getWebhookSchema = z.object({
  webhookId: z.string(),
  webhookToken: z.string().optional()
});

// Create webhook handler
export async function createWebhookHandler(
  args: unknown, 
  context: ToolContext
): Promise<ToolResponse> {
  const { channelId, name, avatar, reason } = CreateWebhookSchema.parse(args);
  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const channel = await context.client.channels.fetch(channelId);
    if (!channel || !channel.isTextBased()) {
      return {
        content: [{ type: "text", text: `Cannot find text channel with ID: ${channelId}` }],
        isError: true
      };
    }

    // Check if the channel supports webhooks
    if (!('createWebhook' in channel)) {
      return {
        content: [{ type: "text", text: `Channel type does not support webhooks: ${channelId}` }],
        isError: true
      };
    }

    // Create the webhook
    const webhook = await channel.createWebhook({
      name: name,
      avatar: avatar,
      reason: reason
    });

    return {
      content: [{ 
        type: "text", 
        text: `Successfully created webhook with ID: ${webhook.id} and token: ${webhook.token}` 
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

// Send webhook message handler
export async function sendWebhookMessageHandler(
  args: unknown, 
  context: ToolContext
): Promise<ToolResponse> {
  const { webhookId, webhookToken, content, username, avatarURL, threadId } = SendWebhookMessageSchema.parse(args);
  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const webhook = await context.client.fetchWebhook(webhookId, webhookToken);
    if (!webhook) {
      return {
        content: [{ type: "text", text: `Cannot find webhook with ID: ${webhookId}` }],
        isError: true
      };
    }

    // Send the message
    await webhook.send({
      content: content,
      username: username,
      avatarURL: avatarURL,
      threadId: threadId
    });

    return {
      content: [{ 
        type: "text", 
        text: `Successfully sent webhook message to webhook ID: ${webhookId}` 
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

// Edit webhook handler
export async function editWebhookHandler(
  args: unknown, 
  context: ToolContext
): Promise<ToolResponse> {
  const { webhookId, webhookToken, name, avatar, channelId, reason } = EditWebhookSchema.parse(args);
  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const webhook = await context.client.fetchWebhook(webhookId, webhookToken);
    if (!webhook) {
      return {
        content: [{ type: "text", text: `Cannot find webhook with ID: ${webhookId}` }],
        isError: true
      };
    }

    // Edit the webhook
    await webhook.edit({
      name: name,
      avatar: avatar,
      channel: channelId,
      reason: reason
    });

    return {
      content: [{ 
        type: "text", 
        text: `Successfully edited webhook with ID: ${webhook.id}` 
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

// Delete webhook handler
export async function deleteWebhookHandler(
  args: unknown, 
  context: ToolContext
): Promise<ToolResponse> {
  const { webhookId, webhookToken, reason } = DeleteWebhookSchema.parse(args);
  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const webhook = await context.client.fetchWebhook(webhookId, webhookToken);
    if (!webhook) {
      return {
        content: [{ type: "text", text: `Cannot find webhook with ID: ${webhookId}` }],
        isError: true
      };
    }

    // Delete the webhook
    await webhook.delete(reason || "Webhook deleted via API");

    return {
      content: [{
        type: "text",
        text: `Successfully deleted webhook with ID: ${webhook.id}`
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

/**
 * Format webhook data for response
 */
function formatWebhook(webhook: Webhook) {
  return {
    id: webhook.id,
    name: webhook.name,
    avatar: webhook.avatar,
    avatarURL: webhook.avatarURL(),
    channelId: webhook.channelId,
    guildId: webhook.guildId,
    type: webhook.type,
    token: webhook.token ? `${webhook.token.slice(0, 10)}...` : null, // Partially redact token for security
    url: webhook.url ? `${webhook.url.slice(0, 80)}...` : null, // Partially show URL
    createdAt: webhook.createdAt?.toISOString(),
    owner: webhook.owner ? {
      id: webhook.owner.id,
      tag: 'tag' in webhook.owner ? webhook.owner.tag : webhook.owner.username
    } : null,
    sourceGuild: webhook.sourceGuild ? {
      id: webhook.sourceGuild.id,
      name: webhook.sourceGuild.name
    } : null,
    sourceChannel: webhook.sourceChannel ? {
      id: webhook.sourceChannel.id,
      name: webhook.sourceChannel.name
    } : null
  };
}

/**
 * List all webhooks in a guild
 */
export async function listGuildWebhooksHandler(
  args: unknown,
  context: ToolContext
): Promise<ToolResponse> {
  const { guildId } = listGuildWebhooksSchema.parse(args);

  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const guild = await context.client.guilds.fetch(guildId);
    const webhooks = await guild.fetchWebhooks();

    const formattedWebhooks = webhooks.map(webhook => formatWebhook(webhook));

    // Group by channel
    const byChannel: Record<string, typeof formattedWebhooks> = {};
    for (const wh of formattedWebhooks) {
      const channelId = wh.channelId || 'unknown';
      if (!byChannel[channelId]) {
        byChannel[channelId] = [];
      }
      byChannel[channelId].push(wh);
    }

    info(`Listed ${webhooks.size} webhooks in guild ${guild.name}`, {
      guildId,
      webhookCount: webhooks.size
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          guildId,
          guildName: guild.name,
          totalWebhooks: webhooks.size,
          webhooks: formattedWebhooks,
          byChannel
        }, null, 2)
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

/**
 * List webhooks in a specific channel
 */
export async function listChannelWebhooksHandler(
  args: unknown,
  context: ToolContext
): Promise<ToolResponse> {
  const { channelId } = listChannelWebhooksSchema.parse(args);

  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const channel = await context.client.channels.fetch(channelId);
    if (!channel) {
      return {
        content: [{ type: "text", text: `Channel ${channelId} not found` }],
        isError: true
      };
    }

    // Check if channel supports webhooks
    if (!('fetchWebhooks' in channel)) {
      return {
        content: [{ type: "text", text: `Channel type does not support webhooks` }],
        isError: true
      };
    }

    const webhookChannel = channel as TextChannel | NewsChannel | ForumChannel | VoiceChannel;
    const webhooks = await webhookChannel.fetchWebhooks();

    const formattedWebhooks = webhooks.map(webhook => formatWebhook(webhook));

    info(`Listed ${webhooks.size} webhooks in channel ${webhookChannel.name}`, {
      channelId,
      webhookCount: webhooks.size
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          channelId,
          channelName: webhookChannel.name,
          guildId: webhookChannel.guildId,
          totalWebhooks: webhooks.size,
          webhooks: formattedWebhooks
        }, null, 2)
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
}

/**
 * Get details about a specific webhook
 */
export async function getWebhookHandler(
  args: unknown,
  context: ToolContext
): Promise<ToolResponse> {
  const { webhookId, webhookToken } = getWebhookSchema.parse(args);

  try {
    if (!context.client.isReady()) {
      return {
        content: [{ type: "text", text: "Discord client not logged in." }],
        isError: true
      };
    }

    const webhook = await context.client.fetchWebhook(webhookId, webhookToken);

    info(`Got webhook info for ${webhook.name}`, {
      webhookId,
      channelId: webhook.channelId
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          ...formatWebhook(webhook),
          // Include full token if token was provided (user has access)
          token: webhookToken ? webhook.token : formatWebhook(webhook).token,
          url: webhookToken ? webhook.url : formatWebhook(webhook).url
        }, null, 2)
      }]
    };
  } catch (error) {
    return handleDiscordError(error);
  }
} 