# AI Tinkerers Discord Server Structure

## Proposed Categories & Channels

### 1. Welcome (Position: 0)
| Channel | Purpose | Type |
|---------|---------|------|
| #welcome | Server intro, rules, links to archives | Text |
| #introductions | New member intros | Text |
| #announcements | Important updates | Text |

### 2. AI Tools (Position: 1)
| Channel | Purpose | Type |
|---------|---------|------|
| #claude | Claude discussion, tips, prompts | Text |
| #chatgpt | ChatGPT and OpenAI tools | Text |
| #local-llms | Ollama, llama.cpp, local models | Text |
| #image-gen | Midjourney, SD, DALL-E | Text |
| #code-assistants | Cursor, Copilot, Claude Code | Text |

### 3. Projects (Position: 2)
| Channel | Purpose | Type |
|---------|---------|------|
| #showcase | Finished projects, demos | Text |
| #work-in-progress | Active builds, seeking feedback | Text |
| #ideas | Project ideas, brainstorming | Text |
| #code-help | Coding questions, debugging | Text |

### 4. Learning (Position: 3)
| Channel | Purpose | Type |
|---------|---------|------|
| #resources | Links, tutorials, courses | Text |
| #papers | Research papers, discussions | Text |
| #questions | General AI questions | Text |

### 5. Community (Position: 4)
| Channel | Purpose | Type |
|---------|---------|------|
| #general | Casual chat | Text |
| #events | Meetups, hackathons, streams | Text |
| #off-topic | Non-AI discussion | Text |
| #voice-lounge | Voice channel | Voice |

### 6. Meta (Position: 5)
| Channel | Purpose | Type |
|---------|---------|------|
| #bot-commands | Bot interactions | Text |
| #feedback | Server suggestions | Text |

## Migration Plan

### From RS Themes to AI Tinkerers

| Old Category | Old Channels | → New Location |
|--------------|--------------|----------------|
| Claude Command Center | 6 channels | → AI Tools, Projects |
| Lumbridge | 2 channels | → Welcome |
| Varrock West Bank | 1 voice | → Community (#voice-lounge) |
| Dwarven Mines | 3 channels | → Projects |
| Slayer Tower | 1 channel | → Projects (#ideas) |
| Forestry Camp | 4 channels | → Learning |
| Runecrafting Labs | 1 channel | → Projects (#work-in-progress) |
| Wilderness | 4 channels | → Community |
| Varrock Library | 3 channels | → Learning |
| Grand Exchange | 3 channels | → Community, Meta |
| Dark Sanctum | 2 channels | → Delete (private/empty) |

## MCP Commands for Migration

```bash
# Step 1: Create new categories
discord_create_category(guildId, "Welcome")
discord_create_category(guildId, "AI Tools")
discord_create_category(guildId, "Projects")
discord_create_category(guildId, "Learning")
discord_create_category(guildId, "Community")
discord_create_category(guildId, "Meta")

# Step 2: Move/rename channels
discord_edit_channel(channelId, { parentId, name })

# Step 3: Delete old categories
discord_delete_category(categoryId)
```

## Channel Naming Convention

- Lowercase with hyphens: `#local-llms`
- Clear, descriptive: `#work-in-progress` not `#wip`
- No emojis in names (clean aesthetic)
- Categories use title case: "AI Tools"

## Permissions (Basic)

| Role | Permissions |
|------|-------------|
| @everyone | Read all public channels |
| @tinkerer | Post in all channels |
| @moderator | Manage messages, kick |
| @admin | Full control |

## Final Channel Count

- **Categories:** 6
- **Text Channels:** 17
- **Voice Channels:** 1
- **Total:** 18 channels + 6 categories

*Much cleaner than current 29 text + 11 categories*
