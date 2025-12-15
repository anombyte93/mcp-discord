#!/usr/bin/env node
/**
 * Bot Integration Setup Script
 * Task 4: Configure bot channels, webhooks, and documentation
 *
 * Execution:
 * npx ts-node scripts/setup-bot-integration.ts
 */

import { Client, GatewayIntentBits, ChannelType } from "discord.js";
import * as fs from "fs";
import * as path from "path";

const GUILD_ID = "1375687159423696927"; // RuneDev guild
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN || "";

interface SetupResult {
  botCommandsChannelId?: string;
  webhookId?: string;
  webhookToken?: string;
  commandsDocPath?: string;
  success: boolean;
  message: string;
}

async function setupBotIntegration(): Promise<SetupResult> {
  const result: SetupResult = { success: false, message: "" };

  try {
    if (!BOT_TOKEN) {
      throw new Error("DISCORD_BOT_TOKEN environment variable not set");
    }

    const client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
      ],
    });

    console.log("🔄 Connecting to Discord...");
    await client.login(BOT_TOKEN);

    const guild = await client.guilds.fetch(GUILD_ID);
    console.log(`✅ Connected to guild: ${guild.name}`);

    // STEP 1: Find or create Meta category
    console.log("\n📂 Step 1: Locating Meta category...");
    let metaCategory = guild.channels.cache.find(
      (c) => c.type === ChannelType.GuildCategory && c.name === "Meta"
    );

    if (!metaCategory) {
      console.log("  Creating Meta category...");
      metaCategory = await guild.channels.create({
        name: "Meta",
        type: ChannelType.GuildCategory,
        reason: "Bot Integration Task 4",
      });
      console.log(`  ✅ Created category: ${metaCategory.id}`);
    } else {
      console.log(`  ✅ Found existing Meta category: ${metaCategory.id}`);
    }

    // STEP 2: Create or find #bot-commands channel
    console.log("\n💬 Step 2: Setting up #bot-commands channel...");
    let botCommandsChannel = guild.channels.cache.find(
      (c) =>
        c.type === ChannelType.GuildText &&
        c.name === "bot-commands" &&
        c.parentId === metaCategory?.id
    );

    if (!botCommandsChannel) {
      console.log("  Creating #bot-commands channel...");
      botCommandsChannel = await guild.channels.create({
        name: "bot-commands",
        type: ChannelType.GuildText,
        parent: metaCategory,
        topic: "Bot interactions, commands, and notifications",
        reason: "Bot Integration Task 4 - Dedicated bot channel",
      });
      console.log(`  ✅ Created channel: ${botCommandsChannel.id}`);
      result.botCommandsChannelId = botCommandsChannel.id;
    } else {
      console.log(`  ✅ Found existing channel: ${botCommandsChannel.id}`);
      result.botCommandsChannelId = botCommandsChannel.id;
    }

    // STEP 3: Create webhook for notifications
    console.log("\n🔗 Step 3: Setting up webhook...");
    const existingWebhooks = await botCommandsChannel.fetchWebhooks();
    let webhook = existingWebhooks.find((w) => w.name === "AI-Tinkerers-Bot");

    if (!webhook) {
      console.log("  Creating webhook...");
      webhook = await botCommandsChannel.createWebhook({
        name: "AI-Tinkerers-Bot",
        reason: "Bot Integration Task 4 - Automated notifications",
      });
      console.log(`  ✅ Created webhook: ${webhook.id}`);
      result.webhookId = webhook.id;
      result.webhookToken = webhook.token;
    } else {
      console.log(`  ✅ Found existing webhook: ${webhook.id}`);
      result.webhookId = webhook.id;
      result.webhookToken = webhook.token;
    }

    // STEP 4: Generate slash commands documentation
    console.log("\n📖 Step 4: Generating slash commands documentation...");
    const commandsDoc = generateCommandsDocumentation();
    const docsDir = path.join(process.cwd(), "docs");
    const docPath = path.join(docsDir, "BOT_COMMANDS.md");

    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }

    fs.writeFileSync(docPath, commandsDoc);
    console.log(`  ✅ Generated documentation: ${docPath}`);
    result.commandsDocPath = docPath;

    // STEP 5: Log webhook credentials securely
    console.log("\n🔐 Step 5: Webhook configuration (store securely)...");
    console.log(`  Webhook ID: ${webhook.id}`);
    console.log(`  Webhook Token: ${webhook.token?.substring(0, 10)}...`);

    // Log a test message
    console.log("\n📨 Step 6: Sending test message via webhook...");
    await webhook.send({
      content: "✅ **Bot Integration Complete**\n\nThe #bot-commands channel is now ready for automated messages and notifications.",
      username: "AI-Tinkerers Bot",
    });
    console.log("  ✅ Test message sent successfully");

    // STEP 7: Create webhook credentials file (NOT in git)
    const credPath = path.join(process.cwd(), ".env.webhook");
    const credContent = `# Webhook credentials for #bot-commands channel
# Generated: ${new Date().toISOString()}
# ⚠️  KEEP THIS FILE SECURE - DO NOT COMMIT TO GIT

WEBHOOK_ID=${webhook.id}
WEBHOOK_TOKEN=${webhook.token}
WEBHOOK_URL=https://discordapp.com/api/webhooks/${webhook.id}/${webhook.token}
BOT_COMMANDS_CHANNEL_ID=${botCommandsChannel.id}
`;

    fs.writeFileSync(credPath, credContent);
    console.log(`\n✅ Webhook credentials saved to: ${credPath}`);
    console.log("   (This file is in .gitignore - do not commit!)");

    await client.destroy();

    result.success = true;
    result.message = "Bot integration setup complete!";

    return result;
  } catch (error) {
    result.success = false;
    result.message = `Error: ${error instanceof Error ? error.message : String(error)}`;
    console.error(`\n❌ ${result.message}`);
    return result;
  }
}

function generateCommandsDocumentation(): string {
  return `# Discord Bot Slash Commands

**Generated:** ${new Date().toISOString()}
**Guild:** AI Tinkerers (RuneDev)
**Status:** Active

## Overview

The AI Tinkerers Discord bot provides server management and automation through slash commands. All commands are available to members with appropriate permissions.

## Available Commands

### General Commands

#### \`/ping\`
**Description:** Check if the bot is responsive
**Permissions:** Everyone
**Usage:**
\`\`\`
/ping
\`\`\`
**Response:** Returns bot latency in milliseconds

#### \`/help\`
**Description:** Show all available commands with descriptions
**Permissions:** Everyone
**Usage:**
\`\`\`
/help
\`\`\`
**Response:** Displays this command reference

#### \`/status\`
**Description:** Check bot status and uptime
**Permissions:** Everyone
**Usage:**
\`\`\`
/status
\`\`\`
**Response:** Bot operational status, uptime, guild info

#### \`/serverinfo\`
**Description:** Get detailed information about this server
**Permissions:** Everyone
**Usage:**
\`\`\`
/serverinfo
\`\`\`
**Response:** Member count, channel count, creation date, owner

### Channel & Category Management

#### \`/channels\`
**Description:** List all text channels in this server
**Permissions:** Everyone
**Usage:**
\`\`\`
/channels
\`\`\`
**Response:** Numbered list of all channels by category

#### \`/categories\`
**Description:** List all categories in this server
**Permissions:** Everyone
**Usage:**
\`\`\`
/categories
\`\`\`
**Response:** List of all categories with channel counts

#### \`/createchannel\`
**Description:** Create a new text channel
**Permissions:** Manage Channels
**Parameters:**
- \`name\` (required): Name of the new channel
- \`category\` (optional): Category to place the channel in
- \`topic\` (optional): Channel topic/description

**Usage:**
\`\`\`
/createchannel name:project-discussion category:Projects topic:Discuss project ideas and updates
\`\`\`

#### \`/createcategory\`
**Description:** Create a new category
**Permissions:** Manage Channels
**Parameters:**
- \`name\` (required): Name of the new category

**Usage:**
\`\`\`
/createcategory name:Workshops
\`\`\`

#### \`/move\`
**Description:** Move a channel to a different category
**Permissions:** Manage Channels
**Parameters:**
- \`channel\` (required): The channel to move
- \`category\` (required): The target category

**Usage:**
\`\`\`
/move channel:#new-channel category:Community
\`\`\`

### Moderation Commands

#### \`/kick\`
**Description:** Kick a member from the server
**Permissions:** Kick Members
**Parameters:**
- \`user\` (required): The user to kick
- \`reason\` (optional): Reason for the kick

**Usage:**
\`\`\`
/kick user:@username reason:Violation of community guidelines
\`\`\`

#### \`/ban\`
**Description:** Ban a user from the server
**Permissions:** Ban Members
**Parameters:**
- \`user\` (required): The user to ban
- \`deletedays\` (optional): Days of messages to delete (0-7)
- \`reason\` (optional): Reason for the ban

**Usage:**
\`\`\`
/ban user:@username deletedays:7 reason:Spam
\`\`\`

#### \`/timeout\`
**Description:** Timeout a member (mute them temporarily)
**Permissions:** Moderate Members
**Parameters:**
- \`user\` (required): The user to timeout
- \`duration\` (required): Duration in minutes (1-40320)
- \`reason\` (optional): Reason for timeout

**Usage:**
\`\`\`
/timeout user:@username duration:60 reason:Warnings
\`\`\`

## Permission Levels

| Permission | Allows |
|-----------|--------|
| Everyone | \`/ping\`, \`/help\`, \`/status\`, \`/serverinfo\`, \`/channels\`, \`/categories\` |
| Manage Channels | \`/createchannel\`, \`/createcategory\`, \`/move\` |
| Moderate Members | \`/timeout\`, \`/kick\`, \`/ban\` |

## Best Practices

1. **Use category-specific channels** - Organize channels logically with \`/createchannel\`
2. **Document purposes** - Use channel topics to describe channel purpose
3. **Keep commands in #bot-commands** - Use this channel for command testing and bot interaction
4. **Report issues** - If bot behaves unexpectedly, notify server admins

## Troubleshooting

### "Command not found"
- Ensure you're in the correct guild
- Check that the bot has slash command permissions
- Try \`/help\` to see available commands

### "Missing permissions"
- Verify your user role has the required permissions
- Contact a server moderator for permission issues

### Bot not responding
- Try \`/ping\` to check bot connectivity
- Check server error logs in #bot-commands
- Restart the bot if necessary

## Contact & Support

For bot-related issues or feature requests:
1. Post in #bot-commands with details
2. Contact server administrators
3. Check project repository for known issues

---

**Last Updated:** ${new Date().toISOString()}
**Bot Status:** ✅ Active and monitoring
`;
}

// Run setup
setupBotIntegration().then((result) => {
  console.log("\n" + "=".repeat(60));
  console.log(`Setup Result: ${result.success ? "✅ SUCCESS" : "❌ FAILED"}`);
  console.log("=".repeat(60));

  if (result.botCommandsChannelId) {
    console.log(`📌 Bot Commands Channel: ${result.botCommandsChannelId}`);
  }
  if (result.webhookId) {
    console.log(`🔗 Webhook ID: ${result.webhookId}`);
  }
  if (result.commandsDocPath) {
    console.log(`📖 Documentation: ${result.commandsDocPath}`);
  }

  console.log(`\n${result.message}`);
  process.exit(result.success ? 0 : 1);
});
