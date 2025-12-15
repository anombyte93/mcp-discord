# Bot Integration Setup Guide

**Task 4:** Bot Integration Configuration
**Status:** In Progress
**Guild ID:** 1375687159423696927 (RuneDev)
**Date:** 2025-12-16

## Overview

This guide documents the bot integration infrastructure setup for the AI Tinkerers Discord server.

## Infrastructure Components

### 1. #bot-commands Channel
- **Location:** Meta category
- **Purpose:** Dedicated channel for bot interactions and command testing
- **Permissions:** Available to all members
- **Features:**
  - Command testing sandbox
  - Bot status messages
  - Automated notifications
  - Webhook messages

### 2. Webhook Configuration
- **Name:** AI-Tinkerers-Bot
- **Channel:** #bot-commands
- **Purpose:** Automated notifications and bot messages
- **Features:**
  - Scheduled announcements
  - Event notifications
  - Analytics reporting
  - Alert messages

### 3. Slash Commands Deployed
All 9 slash commands are deployed to the guild:
- `/ping` - Bot responsiveness check
- `/help` - Show available commands
- `/status` - Bot status and uptime
- `/serverinfo` - Server information
- `/channels` - List channels
- `/categories` - List categories
- `/createchannel` - Create new channel (admin)
- `/createcategory` - Create new category (admin)
- `/move` - Move channel to category (admin)

## Setup Instructions

### Using MCP Tools (Recommended)

```bash
# 1. Get server info
discord_get_server_info(guildId: "1375687159423696927")

# 2. Create Meta category (if not exists)
discord_create_category(
  guildId: "1375687159423696927",
  name: "Meta"
)

# 3. Create #bot-commands channel
discord_create_text_channel(
  guildId: "1375687159423696927",
  name: "bot-commands",
  parent: "META_CATEGORY_ID",
  topic: "Bot interactions, commands, and notifications"
)

# 4. Create webhook
discord_create_webhook(
  channelId: "BOT_COMMANDS_CHANNEL_ID",
  name: "AI-Tinkerers-Bot"
)

# 5. Send test message via webhook
discord_send_webhook_message(
  webhookId: "WEBHOOK_ID",
  webhookToken: "WEBHOOK_TOKEN",
  content: "✅ Bot Integration Complete"
)
```

### Manual Setup (Discord UI)

1. **Create Meta category:**
   - Right-click on empty space in category list
   - Click "Create Category"
   - Name: "Meta"

2. **Create #bot-commands channel:**
   - Right-click on "Meta" category
   - Click "Create Channel"
   - Name: "bot-commands"
   - Topic: "Bot interactions, commands, and notifications"
   - Set View Channel to "Everyone"

3. **Create webhook:**
   - Right-click on #bot-commands
   - Click "Edit Channel"
   - Go to "Webhooks"
   - Click "Create Webhook"
   - Name: "AI-Tinkerers-Bot"
   - Copy webhook URL for automation

## Webhook Configuration

### Webhook Details
- **Channel:** #bot-commands
- **Name:** AI-Tinkerers-Bot
- **Avatar:** (Optional - set to bot avatar)
- **Permissions:** Send messages, embed rich content

### Environment Variables
```bash
WEBHOOK_ID=<webhook_id>
WEBHOOK_TOKEN=<webhook_token>
WEBHOOK_URL=https://discordapp.com/api/webhooks/<id>/<token>
BOT_COMMANDS_CHANNEL_ID=<channel_id>
```

### Usage Examples

**Send notification:**
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"content":"Server maintenance scheduled"}' \
  https://discordapp.com/api/webhooks/<id>/<token>
```

**Send rich embed:**
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "embeds": [{
      "title": "New Event!",
      "description": "Community meetup next Saturday",
      "color": 3447003
    }]
  }' \
  https://discordapp.com/api/webhooks/<id>/<token>
```

## Testing

### 1. Test bot commands:
```
/ping → Should respond with latency
/status → Should show bot info
/help → Should list all commands
```

### 2. Test webhook:
- Send message via webhook to #bot-commands
- Verify webhook avatar and username appear correctly
- Check message formatting renders properly

### 3. Test permissions:
- Try `/createchannel` with non-admin user (should fail)
- Try `/ping` with any user (should succeed)

## Troubleshooting

### Commands not appearing
- Check bot permissions in guild settings
- Verify slash commands are deployed: `/help` should work
- Restart bot if commands don't show after 30 seconds

### Webhook not sending
- Verify webhook URL is correct
- Check webhook still exists (not deleted)
- Verify channel permissions allow webhook messages

### Bot not responding
- Check bot is online
- Try `/ping` in #bot-commands
- Check bot logs for errors

## Next Steps

After basic setup is complete:

1. **Task 5:** Configure welcome automation and role assignment
2. **Task 6:** Set up content strategy and AI news curation
3. **Task 7:** Create event system for community gatherings
4. **Task 8:** Configure moderation tools and automod rules
5. **Task 9:** Set up analytics and metrics reporting

## Files

- `docs/BOT_COMMANDS.md` - Slash commands reference
- `scripts/setup-bot-integration.ts` - Automated setup script
- `scripts/setup-bot-integration-mcp.sh` - MCP-based setup
- `.env.webhook` - Webhook credentials (⚠️ keep secure!)

## References

- Discord.js MCP Tools: `/home/anombyte/Projects/in-progress/DiscordMCP/src/toolList.ts`
- Slash Commands: `/home/anombyte/Projects/in-progress/DiscordMCP/src/slashCommands.ts`
- Task Status: `.taskmaster/tasks/tasks.json`

---

**Status:** Infrastructure setup documentation complete
**Next Phase:** Actual channel and webhook creation via MCP tools
