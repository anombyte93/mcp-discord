/**
 * Task 3: Create Community Engagement Channels
 *
 * This script creates the following channels in the Community category:
 * - #introductions (new member introductions)
 * - #show-and-tell (share AI projects)
 * - #wins (celebrate achievements)
 *
 * Also updates #general topic to encourage discussion
 *
 * Execution: npx ts-node scripts/create-community-channels.ts
 */

import { Client, GatewayIntentBits, ChannelType, REST, Routes } from "discord.js";
import { config } from "dotenv";

config();

const GUILD_ID = "1375687159423696927";
const COMMUNITY_CATEGORY_ID = "1449615365498863749";

interface ChannelConfig {
  name: string;
  topic: string;
}

const CHANNELS_TO_CREATE: ChannelConfig[] = [
  {
    name: "introductions",
    topic: "Welcome! Introduce yourself and tell the community about your AI interests, projects, and goals."
  },
  {
    name: "show-and-tell",
    topic: "Share your AI projects, experiments, and creations. Show off what you're working on or have built!"
  },
  {
    name: "wins",
    topic: "Celebrate achievements, milestones, and success stories! Everyone loves a good win."
  }
];

async function createCommunityChannels() {
  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    throw new Error("DISCORD_TOKEN environment variable not set");
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds]
  });

  try {
    await client.login(token);
    console.log("✓ Discord client authenticated");

    const guild = await client.guilds.fetch(GUILD_ID);
    console.log(`✓ Guild fetched: ${guild.name}`);

    const createdChannels = [];

    // Create each community engagement channel
    for (const channelConfig of CHANNELS_TO_CREATE) {
      console.log(`\nCreating #${channelConfig.name}...`);

      const channel = await guild.channels.create({
        name: channelConfig.name,
        type: ChannelType.GuildText,
        topic: channelConfig.topic,
        reason: "Task 3: Community Features - Community Engagement Channel"
      });

      console.log(`✓ Channel created: #${channel.name} (ID: ${channel.id})`);

      // Move to Community category
      await channel.setParent(COMMUNITY_CATEGORY_ID, {
        lockPermissions: false,
        reason: "Moving to Community category"
      });

      console.log(`✓ Moved to Community category`);
      console.log(`  Topic: ${channelConfig.topic}`);

      createdChannels.push({
        name: channel.name,
        id: channel.id,
        topic: channel.topic
      });
    }

    // Update #general channel topic
    console.log("\nUpdating #general topic...");
    const generalChannel = guild.channels.cache.find(
      ch => ch.isTextBased() && ch.name === "general"
    );

    if (generalChannel && "setTopic" in generalChannel) {
      await (generalChannel as any).setTopic(
        "Main community discussion space. Share ideas, ask questions, and engage in thoughtful conversation about AI, tools, and technology."
      );
      console.log("✓ Updated #general topic");
    } else {
      console.warn("⚠ Could not find or update #general channel");
    }

    // Summary
    console.log("\n" + "=".repeat(60));
    console.log("TASK 3: COMMUNITY FEATURES - EXECUTION COMPLETE");
    console.log("=".repeat(60));
    console.log("\nChannels Created:");
    for (const ch of createdChannels) {
      console.log(`  • #${ch.name} (${ch.id})`);
      console.log(`    Topic: ${ch.topic}`);
    }
    console.log(`\nTotal: ${createdChannels.length} channels created`);
    console.log("Category: Community");
    console.log("\n✓ All community engagement channels are ready!");

  } catch (error) {
    console.error("❌ Error creating channels:", error);
    process.exit(1);
  } finally {
    await client.destroy();
  }
}

// Run the script
createCommunityChannels().catch(console.error);
