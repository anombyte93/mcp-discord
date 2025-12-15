#!/usr/bin/env node
/**
 * Deploy Discord Slash Commands
 *
 * Usage:
 *   npx ts-node src/deploy-commands.ts              # Deploy globally
 *   npx ts-node src/deploy-commands.ts <guildId>    # Deploy to specific guild (instant)
 *
 * Environment variables required:
 *   DISCORD_TOKEN - Your bot token
 *   DISCORD_CLIENT_ID - Your application's client ID
 */

import { config as dotenvConfig } from 'dotenv';
import { deploySlashCommands } from './slashCommands.js';

dotenvConfig();

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.argv[2]; // Optional guild ID for faster testing

if (!token) {
  console.error('Error: DISCORD_TOKEN environment variable is required');
  process.exit(1);
}

if (!clientId) {
  console.error('Error: DISCORD_CLIENT_ID environment variable is required');
  console.error('You can find this in the Discord Developer Portal under your application\'s General Information');
  process.exit(1);
}

console.log(`Deploying slash commands...`);
console.log(`Client ID: ${clientId}`);
console.log(`Guild ID: ${guildId || 'Global (all servers)'}`);

deploySlashCommands(token, clientId, guildId)
  .then(() => {
    console.log('Successfully deployed slash commands!');
    if (!guildId) {
      console.log('Note: Global commands may take up to 1 hour to appear in all servers.');
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error('Failed to deploy commands:', err);
    process.exit(1);
  });
