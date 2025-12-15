# AI Tinkerers Discord Project

## Project Context

This is a **Discord MCP server** being repurposed for the **AI Tinkerers** community - a group for AI enthusiasts, students, and educators to explore AI tools, share projects, and learn together.

### Origin
- Previously: Equinum College Discord (teaching-focused, RS-themed categories)
- Now: AI Tinkerers community hub

### Technical Stack
- **MCP Server**: Node.js + TypeScript + discord.js
- **Tools**: 25+ MCP tools for Discord automation
- **Slash Commands**: 9 deployed commands for server management
- **Guild ID**: `1375687159423696927` (RuneDev server)

## Key Files

| File | Purpose |
|------|---------|
| `AI_TINKERERS_PROJECT.md` | Main project planning document |
| `SESSION_CHECKPOINT.md` | Session state and progress |
| `src/toolList.ts` | All available MCP tools |
| `src/slashCommands.ts` | Discord slash command definitions |

## MCP Tool Quick Reference

### Server Management
```
discord_get_server_info(guildId) - Get server structure
discord_create_category(guildId, name) - Create category
discord_edit_channel(channelId, {...}) - Move/rename channels
discord_delete_channel(channelId) - Delete channels
```

### Content Operations
```
discord_read_messages(channelId, limit) - Read channel content
discord_search_messages(guildId, {...}) - Search messages
discord_send(channelId, message) - Send messages
```

### Forum Operations
```
discord_get_forum_channels(guildId) - List forums
discord_create_forum_post(forumChannelId, title, content) - Create posts
```

## Current Task: AI Tinkerers Migration

### Phase 1: Audit (In Progress)
- Export current server structure
- Identify content worth archiving
- Map old categories to new structure

### Phase 2: Restructure
- Create AI Tinkerers categories
- Migrate valuable channels
- Archive Equinum content

### Phase 3: Populate
- Add welcome content
- Create resource channels
- Set up community features

## Archive Strategy

**Chosen Format:** External markdown documentation
- Content exported to `archives/` directory
- Topics organized in markdown files
- Shareable via links, searchable with standard tools
- Discord server kept clean and community-focused

**Directory Structure:**
```
archives/
├── equinum/     # Legacy college content
├── resources/   # Curated AI resources
└── topics/      # Topic-based archives
```

## Audience Focus

**Primary:** AI Tinkerers (community-focused)
- Project sharing and exploration
- Tool discussions and discoveries
- Students welcome as part of the community

## Security Rules

- Never expose student personal data
- Review content before making public
- Keep credentials out of archives
- Private channels for sensitive discussions
