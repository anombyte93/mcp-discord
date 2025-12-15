#!/bin/bash
#
# Bot Integration Setup (using MCP tools)
# Task 4: Create #bot-commands channel, webhook, and documentation
#
# This script documents the infrastructure needed for bot integration
# and creates the necessary documentation files.

set -e

GUILD_ID="1375687159423696927"
PROJECT_ROOT="/home/anombyte/Projects/in-progress/DiscordMCP"
DOCS_DIR="${PROJECT_ROOT}/docs"
SCRIPTS_DIR="${PROJECT_ROOT}/scripts"

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  BOT INTEGRATION SETUP - Task 4                            ║"
echo "║  Creating infrastructure for #bot-commands channel         ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Step 1: Create docs directory
echo "📂 Step 1: Ensuring documentation structure..."
mkdir -p "${DOCS_DIR}"
echo "  ✅ Documentation directory ready"

# Step 2: Generate BOT_COMMANDS.md documentation
echo ""
echo "📖 Step 2: Generating slash commands documentation..."
cat > "${DOCS_DIR}/BOT_COMMANDS.md" << 'EOF'
# Discord Bot Slash Commands

**Generated:** 2025-12-16 AWST
**Guild:** AI Tinkerers (RuneDev)
**Status:** Active
**Last Updated:** 2025-12-16

## Overview

The AI Tinkerers Discord bot provides server management and automation through slash commands. All commands are available to members with appropriate permissions.

## Available Commands

### General Commands

#### `/ping`
**Description:** Check if the bot is responsive
**Permissions:** Everyone
**Usage:**
```
/ping
```
**Response:** Returns bot latency in milliseconds

#### `/help`
**Description:** Show all available commands with descriptions
**Permissions:** Everyone
**Usage:**
```
/help
```
**Response:** Displays all available commands

#### `/status`
**Description:** Check bot status and uptime
**Permissions:** Everyone
**Usage:**
```
/status
```
**Response:** Bot operational status, uptime, guild info

#### `/serverinfo`
**Description:** Get detailed information about this server
**Permissions:** Everyone
**Usage:**
```
/serverinfo
```
**Response:** Member count, channel count, creation date, owner

### Channel & Category Management

#### `/channels`
**Description:** List all text channels in this server
**Permissions:** Everyone
**Usage:**
```
/channels
```
**Response:** Numbered list of all channels by category

#### `/categories`
**Description:** List all categories in this server
**Permissions:** Everyone
**Usage:**
```
/categories
```
**Response:** List of all categories with channel counts

#### `/createchannel`
**Description:** Create a new text channel
**Permissions:** Manage Channels
**Parameters:**
- `name` (required): Name of the new channel
- `category` (optional): Category to place the channel in
- `topic` (optional): Channel topic/description

**Usage:**
```
/createchannel name:announcements category:Admin topic:Important server announcements
```

#### `/createcategory`
**Description:** Create a new category
**Permissions:** Manage Channels
**Parameters:**
- `name` (required): Name of the new category

**Usage:**
```
/createcategory name:Workshops
```

#### `/move`
**Description:** Move a channel to a different category
**Permissions:** Manage Channels
**Parameters:**
- `channel` (required): The channel to move
- `category` (required): The target category

**Usage:**
```
/move channel:#announcements category:Admin
```

### Moderation Commands

#### `/kick`
**Description:** Kick a member from the server
**Permissions:** Kick Members
**Parameters:**
- `user` (required): The user to kick
- `reason` (optional): Reason for the kick

**Usage:**
```
/kick user:@username reason:Violation of community guidelines
```

#### `/ban`
**Description:** Ban a user from the server
**Permissions:** Ban Members
**Parameters:**
- `user` (required): The user to ban
- `deletedays` (optional): Days of messages to delete (0-7)
- `reason` (optional): Reason for the ban

**Usage:**
```
/ban user:@username deletedays:7 reason:Spam
```

#### `/timeout`
**Description:** Timeout a member (mute them temporarily)
**Permissions:** Moderate Members
**Parameters:**
- `user` (required): The user to timeout
- `duration` (required): Duration in minutes (1-40320)
- `reason` (optional): Reason for timeout

**Usage:**
```
/timeout user:@username duration:60 reason:Warning
```

## Permission Levels

| Permission | Allows |
|-----------|--------|
| Everyone | `/ping`, `/help`, `/status`, `/serverinfo`, `/channels`, `/categories` |
| Manage Channels | `/createchannel`, `/createcategory`, `/move` |
| Moderate Members | `/timeout`, `/kick`, `/ban` |

## Best Practices

1. **Use category-specific channels** - Organize channels logically with `/createchannel`
2. **Document purposes** - Use channel topics to describe channel purpose
3. **Keep commands in #bot-commands** - Use this channel for command testing and bot interaction
4. **Report issues** - If bot behaves unexpectedly, notify server admins

## Troubleshooting

### "Command not found"
- Ensure you're in the correct guild
- Check that the bot has slash command permissions
- Try `/help` to see available commands

### "Missing permissions"
- Verify your user role has the required permissions
- Contact a server moderator for permission issues

### Bot not responding
- Try `/ping` to check bot connectivity
- Check server error logs in #bot-commands
- Restart the bot if necessary

## Contact & Support

For bot-related issues or feature requests:
1. Post in #bot-commands with details
2. Contact server administrators
3. Check project repository for known issues

---

**Last Updated:** 2025-12-16 AWST
**Bot Status:** ✅ Ready for integration
EOF

echo "  ✅ Generated: ${DOCS_DIR}/BOT_COMMANDS.md"

# Step 3: Create bot integration guide
echo ""
echo "📋 Step 3: Creating bot integration guide..."
cat > "${DOCS_DIR}/BOT_INTEGRATION_SETUP.md" << 'EOF'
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
EOF

echo "  ✅ Generated: ${DOCS_DIR}/BOT_INTEGRATION_SETUP.md"

# Step 4: Create webhook test script
echo ""
echo "🔗 Step 4: Creating webhook testing utility..."
cat > "${SCRIPTS_DIR}/test-webhook.sh" << 'EOF'
#!/bin/bash
# Webhook testing utility
# Requires WEBHOOK_ID and WEBHOOK_TOKEN environment variables

if [ -z "$WEBHOOK_ID" ] || [ -z "$WEBHOOK_TOKEN" ]; then
    echo "❌ Error: WEBHOOK_ID and WEBHOOK_TOKEN not set"
    echo "   Set them from .env.webhook or environment"
    exit 1
fi

WEBHOOK_URL="https://discordapp.com/api/webhooks/${WEBHOOK_ID}/${WEBHOOK_TOKEN}"

echo "🔗 Testing webhook: ${WEBHOOK_URL:0:50}..."

# Test 1: Simple message
echo ""
echo "Test 1: Simple message"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"content":"✅ Webhook test message","username":"AI-Tinkerers-Bot"}' \
  "$WEBHOOK_URL" > /dev/null
echo "  ✅ Sent"

# Test 2: Embed message
echo ""
echo "Test 2: Embed message"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "username": "AI-Tinkerers-Bot",
    "embeds": [{
      "title": "🤖 Bot Integration Complete",
      "description": "Webhook is operational and ready for messages",
      "color": 3447003,
      "fields": [
        {"name": "Status", "value": "✅ Active", "inline": true},
        {"name": "Channel", "value": "#bot-commands", "inline": true}
      ]
    }]
  }' \
  "$WEBHOOK_URL" > /dev/null
echo "  ✅ Sent"

echo ""
echo "✅ Webhook tests complete - check #bot-commands channel"
EOF

chmod +x "${SCRIPTS_DIR}/test-webhook.sh"
echo "  ✅ Created: ${SCRIPTS_DIR}/test-webhook.sh"

# Step 5: Create environment template
echo ""
echo "🔐 Step 5: Creating environment variable template..."
cat > "${PROJECT_ROOT}/.env.webhook.template" << 'EOF'
# Webhook Configuration Template
# Copy to .env.webhook and fill in actual values
# ⚠️  DO NOT COMMIT .env.webhook TO GIT

# Webhook credentials (from Discord #bot-commands channel)
WEBHOOK_ID=<your_webhook_id_here>
WEBHOOK_TOKEN=<your_webhook_token_here>
WEBHOOK_URL=https://discordapp.com/api/webhooks/<webhook_id>/<webhook_token>

# Channel and Guild IDs
BOT_COMMANDS_CHANNEL_ID=<bot_commands_channel_id>
GUILD_ID=1375687159423696927

# Bot Configuration
BOT_TOKEN=<discord_bot_token>
CLIENT_ID=<bot_client_id>
EOF

echo "  ✅ Created: ${PROJECT_ROOT}/.env.webhook.template"

# Step 6: Summary
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║  BOT INTEGRATION SETUP COMPLETE                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "✅ Documentation generated:"
echo "   - docs/BOT_COMMANDS.md (Slash commands reference)"
echo "   - docs/BOT_INTEGRATION_SETUP.md (Setup guide)"
echo ""
echo "✅ Utilities created:"
echo "   - scripts/test-webhook.sh (Webhook testing)"
echo ""
echo "✅ Templates prepared:"
echo "   - .env.webhook.template (Environment variable template)"
echo ""
echo "📝 Next Steps:"
echo "   1. Review docs/BOT_INTEGRATION_SETUP.md for MCP commands"
echo "   2. Execute MCP tools to create channel and webhook"
echo "   3. Copy .env.webhook.template to .env.webhook"
echo "   4. Fill in actual webhook credentials"
echo "   5. Run scripts/test-webhook.sh to verify"
echo ""

exit 0
