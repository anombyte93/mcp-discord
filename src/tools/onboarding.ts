/**
 * Onboarding Infrastructure Tools
 * Handles setup of onboarding channels and welcome flows
 */

import { Client, ChannelType, PermissionFlagsBits, CategoryChannel } from "discord.js";
import { ToolResponse, formatErrorResponse } from "../errors.js";

// Onboarding channel definitions
const ONBOARDING_CHANNELS = {
  category: {
    name: "🚀 START HERE",
    position: 0,
  },
  channels: [
    {
      name: "welcome",
      position: 0,
      topic: "Welcome to AI Tinkerers! Start here to learn about our community.",
    },
    {
      name: "rules",
      position: 1,
      topic:
        "Community guidelines and expectations - please read before posting",
    },
    {
      name: "role-select",
      position: 2,
      topic: "React with emojis to choose your interests and get role badges",
    },
  ],
};

export async function setupOnboardingCategory(
  client: Client,
  guildId: string
): Promise<ToolResponse> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return formatErrorResponse("Guild not found", `Guild ${guildId}`);
    }

    // Create the onboarding category at position 0
    const category = await guild.channels.create({
      name: ONBOARDING_CHANNELS.category.name,
      type: ChannelType.GuildCategory,
      position: ONBOARDING_CHANNELS.category.position,
      reason: "Onboarding infrastructure setup",
    });

    return {
      success: true,
      data: {
        categoryId: category.id,
        categoryName: category.name,
        message: "Onboarding category created successfully",
      },
    };
  } catch (error) {
    return formatErrorResponse("Failed to create onboarding category", error);
  }
}

export async function setupOnboardingChannels(
  client: Client,
  guildId: string,
  categoryId: string
): Promise<ToolResponse> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return formatErrorResponse("Guild not found", `Guild ${guildId}`);
    }

    const createdChannels = [];

    for (const channelConfig of ONBOARDING_CHANNELS.channels) {
      const channel = await guild.channels.create({
        name: channelConfig.name,
        type: ChannelType.GuildText,
        parent: categoryId,
        topic: channelConfig.topic,
        nsfw: false,
        position: channelConfig.position,
        reason: "Onboarding infrastructure setup",
      });

      createdChannels.push({
        id: channel.id,
        name: channel.name,
        topic: channel.topic,
      });
    }

    return {
      success: true,
      data: {
        channelsCreated: createdChannels.length,
        channels: createdChannels,
        message: `Created ${createdChannels.length} onboarding channels`,
      },
    };
  } catch (error) {
    return formatErrorResponse(
      "Failed to create onboarding channels",
      error
    );
  }
}

export async function setupCompleteOnboarding(
  client: Client,
  guildId: string
): Promise<ToolResponse> {
  try {
    // Step 1: Create category
    const categoryResult = await setupOnboardingCategory(client, guildId);
    if (!categoryResult.success) {
      return categoryResult;
    }

    const categoryId = (categoryResult.data as any).categoryId;

    // Step 2: Create channels in category
    const channelsResult = await setupOnboardingChannels(
      client,
      guildId,
      categoryId
    );
    if (!channelsResult.success) {
      return channelsResult;
    }

    return {
      success: true,
      data: {
        setup: "complete",
        category: (categoryResult.data as any),
        channels: (channelsResult.data as any),
        message:
          "Onboarding infrastructure setup complete. Ready for welcome message deployment.",
      },
    };
  } catch (error) {
    return formatErrorResponse("Failed to complete onboarding setup", error);
  }
}

export async function getOnboardingStatus(
  client: Client,
  guildId: string
): Promise<ToolResponse> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return formatErrorResponse("Guild not found", `Guild ${guildId}`);
    }

    // Check if onboarding category exists
    const category = guild.channels.cache.find(
      (ch) =>
        ch.isCategory() &&
        ch.name === ONBOARDING_CHANNELS.category.name
    );

    if (!category) {
      return {
        success: true,
        data: {
          status: "not_started",
          message: "Onboarding infrastructure not yet created",
        },
      };
    }

    // Check which channels exist
    const existingChannels = ONBOARDING_CHANNELS.channels
      .map((config) => ({
        name: config.name,
        exists: !!guild.channels.cache.find(
          (ch) =>
            ch.parentId === category.id &&
            ch.name === config.name &&
            ch.isTextBased()
        ),
      }))
      .filter((ch) => ch.exists);

    return {
      success: true,
      data: {
        status: "in_progress",
        categoryId: category.id,
        categoryName: category.name,
        channelsCreated: existingChannels.length,
        channels: existingChannels,
        message: `Onboarding infrastructure ${existingChannels.length === 3 ? "complete" : "partially complete"}`,
      },
    };
  } catch (error) {
    return formatErrorResponse("Failed to get onboarding status", error);
  }
}
