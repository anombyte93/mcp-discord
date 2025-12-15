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
