# Local Discord MCP Setup

## Your Bot Details

- **Bot Name**: CLAUDE_MCP_BOT#8568
- **App ID**: 1449599130149060679
- **Public Key**: edc8555b9c390c00f79070af8c0be0f6687f3356bb833672ad6480af237086e6

## Invite Bot to Your Server

**Click this link to add the bot:**

https://discord.com/oauth2/authorize?client_id=1449599130149060679&permissions=8&integration_type=0&scope=bot+applications.commands

## MCP Configuration

Added to `~/.claude.json`:

```json
{
  "discord": {
    "type": "stdio",
    "command": "node",
    "args": [
      "/home/anombyte/Projects/in-progress/DiscordMCP/build/index.js",
      "--config",
      "MTQ0OTU5OTEzMDE0OTA2MDY3OQ.GuYewo.IeMwcUhKb7QAKtgBVmMpzegGBESrDP8fg23U5I"
    ]
  }
}
```

## After Setup

1. **Invite bot** using link above
2. **Restart Claude Code** (`Ctrl+C` then `claude`)
3. **Test** with: "List my Discord servers"

## Available Commands

Once restarted, ask Claude to:
- "Send 'Hello from Claude!' to #general"
- "List all channels in my Discord"
- "Search messages containing 'important'"
- "Create a channel called 'ai-automation'"

## Intents Enabled

- ✅ Presence Intent
- ✅ Server Members Intent
- ✅ Message Content Intent
