/**
 * Onboarding Deployment Script
 * Executes the onboarding infrastructure setup
 * Usage: npx ts-node src/deployOnboarding.ts [guildId] [token]
 */

import { Client, GatewayIntentBits, ChannelType } from "discord.js";
import * as fs from "fs";
import * as path from "path";

// Color codes for terminal output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  blue: "\x1b[34m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
};

function log(color: string, message: string) {
  console.log(`${color}${message}${colors.reset}`);
}

interface OnboardingConfig {
  categoryName: string;
  categoryPosition: number;
  channels: Array<{
    name: string;
    position: number;
    topic: string;
  }>;
}

const ONBOARDING_CONFIG: OnboardingConfig = {
  categoryName: "🚀 START HERE",
  categoryPosition: 0,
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

async function deployOnboarding(
  token: string,
  guildId: string
): Promise<void> {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  try {
    log(colors.blue, "🚀 AI Tinkerers Onboarding Setup");
    log(colors.blue, "================================\n");

    // Login to Discord
    log(colors.yellow, "📡 Connecting to Discord...");
    await client.login(token);

    // Fetch the guild
    log(colors.yellow, "📍 Fetching guild...");
    const guild = await client.guilds.fetch(guildId);
    if (!guild) {
      log(colors.red, `❌ Guild ${guildId} not found`);
      process.exit(1);
    }
    log(colors.green, `✓ Found guild: ${guild.name}`);

    // Step 1: Create the onboarding category
    log(colors.yellow, "\n📂 Creating onboarding category...");
    const category = await guild.channels.create({
      name: ONBOARDING_CONFIG.categoryName,
      type: ChannelType.GuildCategory,
      position: ONBOARDING_CONFIG.categoryPosition,
      reason: "Onboarding infrastructure setup",
    });
    log(colors.green, `✓ Category created: ${category.name} (ID: ${category.id})`);

    // Step 2: Create onboarding channels
    log(colors.yellow, "\n📝 Creating onboarding channels...");
    const channelIds: { [key: string]: string } = {};

    for (const channelConfig of ONBOARDING_CONFIG.channels) {
      const channel = await guild.channels.create({
        name: channelConfig.name,
        type: ChannelType.GuildText,
        parent: category.id,
        topic: channelConfig.topic,
        nsfw: false,
        position: channelConfig.position,
        reason: "Onboarding infrastructure setup",
      });
      channelIds[channelConfig.name] = channel.id;
      log(colors.green, `✓ Created #${channel.name} (ID: ${channel.id})`);
    }

    // Step 3: Save configuration for reference
    log(colors.yellow, "\n💾 Saving configuration...");
    const configOutput = {
      timestamp: new Date().toISOString(),
      guildId,
      guildName: guild.name,
      category: {
        id: category.id,
        name: category.name,
        position: category.position,
      },
      channels: ONBOARDING_CONFIG.channels.map((config) => ({
        ...config,
        id: channelIds[config.name],
      })),
      nextSteps: [
        "Post welcome message to #welcome using discord_send tool",
        "Post rules to #rules channel",
        "Set up role-select message with emoji reactions",
        "Test onboarding flow with a test user",
      ],
    };

    const configPath = path.join(
      __dirname,
      "..",
      "onboarding-deployment-config.json"
    );
    fs.writeFileSync(configPath, JSON.stringify(configOutput, null, 2));
    log(colors.green, `✓ Configuration saved to ${configPath}`);

    // Summary
    log(colors.blue, "\n✅ Onboarding Infrastructure Setup Complete!");
    log(colors.blue, "================================\n");
    log(colors.green, `Guild: ${guild.name}`);
    log(colors.green, `Category: ${category.name} (${category.id})`);
    log(colors.green, `Channels Created: ${Object.keys(channelIds).length}`);
    log(colors.green, "• #welcome");
    log(colors.green, "• #rules");
    log(colors.green, "• #role-select");

    log(colors.blue, "\n📋 Next Steps:");
    log(colors.yellow, "1. Post welcome message to #welcome");
    log(colors.yellow, "2. Post community rules to #rules");
    log(colors.yellow, "3. Set up role-select emoji reactions");
    log(colors.yellow, "4. Test with a new user\n");

    process.exit(0);
  } catch (error) {
    log(colors.red, `\n❌ Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  } finally {
    await client.destroy();
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const guildId = args[0] || "1341591609858330736"; // Default to AI Tinkerers guild
const token = args[1] || process.env.DISCORD_TOKEN;

if (!token) {
  log(colors.red, "❌ Error: DISCORD_TOKEN not provided");
  log(colors.yellow, "Usage: npx ts-node src/deployOnboarding.ts [guildId] [token]");
  log(colors.yellow, "Or set DISCORD_TOKEN environment variable");
  process.exit(1);
}

log(colors.yellow, `Guild ID: ${guildId}`);
deployOnboarding(token, guildId);
