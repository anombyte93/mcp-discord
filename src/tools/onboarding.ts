/**
 * Onboarding Infrastructure Tools
 * Handles setup of onboarding channels and welcome flows
 *
 * Note: These are utility functions for future integration into MCP tools.
 * Currently, use src/deployOnboarding.ts for standalone deployment.
 */

import { Client, ChannelType, CategoryChannel } from "discord.js";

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

interface OnboardingResult {
  success: boolean;
  categoryId?: string;
  channelIds?: { [key: string]: string };
  message: string;
  error?: string;
}

export async function setupOnboardingCategory(
  client: Client,
  guildId: string
): Promise<OnboardingResult> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return {
        success: false,
        message: "Guild not found",
        error: `Guild ${guildId}`,
      };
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
      categoryId: category.id,
      message: "Onboarding category created successfully",
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to create onboarding category",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function setupOnboardingChannels(
  client: Client,
  guildId: string,
  categoryId: string
): Promise<OnboardingResult> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return {
        success: false,
        message: "Guild not found",
        error: `Guild ${guildId}`,
      };
    }

    const channelIds: { [key: string]: string } = {};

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

      channelIds[channelConfig.name] = channel.id;
    }

    return {
      success: true,
      channelIds,
      message: `Created ${Object.keys(channelIds).length} onboarding channels`,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to create onboarding channels",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function setupCompleteOnboarding(
  client: Client,
  guildId: string
): Promise<OnboardingResult> {
  try {
    // Step 1: Create category
    const categoryResult = await setupOnboardingCategory(client, guildId);
    if (!categoryResult.success) {
      return categoryResult;
    }

    const categoryId = categoryResult.categoryId!;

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
      categoryId,
      channelIds: channelsResult.channelIds,
      message: "Onboarding infrastructure setup complete",
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to complete onboarding setup",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function getOnboardingStatus(
  client: Client,
  guildId: string
): Promise<OnboardingResult> {
  try {
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      return {
        success: false,
        message: "Guild not found",
        error: `Guild ${guildId}`,
      };
    }

    // Check if onboarding category exists
    const category = guild.channels.cache.find(
      (ch) =>
        ch instanceof CategoryChannel &&
        ch.name === ONBOARDING_CHANNELS.category.name
    );

    if (!category) {
      return {
        success: true,
        message: "Onboarding infrastructure not yet created",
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
      categoryId: category.id,
      message: `Onboarding infrastructure ${existingChannels.length === 3 ? "complete" : "partially complete"}`,
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to get onboarding status",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
