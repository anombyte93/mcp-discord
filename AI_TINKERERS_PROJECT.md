# AI Tinkerers Discord Server Project

**Project Started:** 2025-12-15
**Status:** Initializing
**Purpose:** Refactor Discord server from Equinum College to AI Tinkerers community

## Vision

Transform the existing Discord infrastructure into a welcoming hub for:
- **AI Tinkerers** - Enthusiasts exploring AI tools, building projects, sharing discoveries
- **Students** - Learning AI concepts with structured resources and guidance
- **Educators** - Sharing knowledge and curated content

## Goals

1. **Archive existing content** in navigable, organized format
2. **Rebrand server** from RS-themed/Equinum to AI Tinkerers
3. **Create topic-based organization** for easy discovery
4. **Maintain dual audience support** (students + tinkerers)
5. **Security-conscious** - No sensitive data exposed

## Content Organization Strategy

### Proposed Category Structure

| Category | Purpose | Channels |
|----------|---------|----------|
| **Welcome** | Onboarding, rules, introductions | #welcome, #introductions, #rules |
| **AI Tools & Platforms** | Discussion of tools | #claude, #chatgpt, #midjourney, #local-llms |
| **Learning Resources** | Educational content | #tutorials, #courses, #papers, #videos |
| **Projects & Builds** | Show and tell | #project-showcase, #work-in-progress, #code-help |
| **Weekly Topics** | Structured learning | #week-N-topic (archive format) |
| **General** | Community chat | #general, #off-topic, #events |
| **Archive** | Historical content | #equinum-archive, #legacy-resources |

### Archive Format (DECIDED)

**External Markdown Documentation**
- Content exported to `archives/` directory in this repo
- Organized by topic in markdown files
- Shareable via links (GitHub, hosted, or direct)
- Discord server stays clean and focused on community

**Directory Structure:**
```
archives/
├── equinum/           # Legacy Equinum content (index.md + topics)
├── resources/         # Curated AI resources (tools, tutorials, papers)
└── topics/            # Topic-based archives
```

**Audience Focus:** AI Tinkerers First
- Community-driven exploration and sharing
- Students integrated as community members, not primary focus
- Less structured, more collaborative

## Current Server State (from SESSION_CHECKPOINT)

Current RS-themed categories to refactor:
- Claude Command Center (6 channels)
- Lumbridge (2 channels)
- Dwarven Mines (3 channels)
- Slayer Tower (1 channel)
- Forestry Camp (4 channels)
- Runecrafting Labs (1 channel)
- Wilderness (4 channels)
- Varrock Library (3 channels)
- Grand Exchange (3 channels)
- Dark Sanctum (2 channels)

**Total:** 29 text + 1 voice + 11 categories

## Technical Capabilities

### MCP Tools Available
- `discord_get_server_info` - Audit current structure
- `discord_read_messages` - Export content from channels
- `discord_edit_channel` - Rename and reorganize
- `discord_create_category` - Create AI Tinkerers categories
- `discord_delete_category` - Remove RS-themed categories
- `discord_create_forum_post` - Create archive posts
- `discord_search_messages` - Find specific content

### Slash Commands Available
- `/channels` - List channels
- `/categories` - List categories
- `/move` - Move channels
- `/createchannel` - Create channels
- `/createcategory` - Create categories

## Phases

### Phase 1: Content Audit
- [ ] Export message counts per channel
- [ ] Identify valuable content to archive
- [ ] Map RS themes to AI Tinkerers equivalents
- [ ] Identify sensitive content to exclude

### Phase 2: Structure Design
- [ ] Finalize category structure
- [ ] Design archive format (forum vs channels)
- [ ] Create channel naming conventions
- [ ] Plan permission structure

### Phase 3: Migration Execution
- [ ] Create new categories
- [ ] Move/rename channels
- [ ] Archive valuable content
- [ ] Delete empty/obsolete channels

### Phase 4: Content Population
- [ ] Add welcome/onboarding content
- [ ] Create resource posts
- [ ] Set up pinned messages
- [ ] Configure forum tags

## Security Considerations

- No student personal data in public channels
- No credentials or API keys in archived content
- Review all exported content before publishing
- Private channels for sensitive discussions

## Next Steps

1. **Immediate:** Audit current server with `discord_get_server_info`
2. **Today:** Export and review channel content
3. **This Week:** Execute migration
