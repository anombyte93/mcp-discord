# Task 2: Channel Architecture - MCP Execution Guide

**Status**: Ready for Execution via MCP Tools
**Guild ID**: 1375687159423696927
**Date**: 2025-12-16

---

## Channel & Category IDs Reference

From SESSION_CHECKPOINT.md (December 15, 2025):

### Equinum Archive (9):
- Category: `1450067173832659036`
- class-recordings: `1450067235426144286`
- class-resources: `1450067237577822310`
- webinar-resources: `1450067239817445479`
- zoom-chat-logs: `1450067242397077567`
- 2025-class-resources: `1450067245140279388`
- evening-class-resources: `1450067248197931028`
- in-class-content: `1450067250508726454`

### Other Categories (to be identified/repositioned):
Need to fetch via `discord_get_server_info` to get IDs for:
- 🤖 Claude Hub
- 💬 Community
- 🧠 AI Tools
- 🔐 Security
- 📚 Learning
- 📰 Resources
- 💻 Development
- 🎙️ Voice

---

## Execution Sequence

### Phase 1: Get Current Server Structure
```bash
# Fetch complete server info including all category and channel IDs
mcp__discord-mcp__discord_get_server_info({
  "guildId": "1375687159423696927"
})
```

**Output**: Will provide all current channel and category IDs needed for remaining steps.

---

### Phase 2: Create "🚀 START HERE" Category

```bash
mcp__discord-mcp__discord_create_category({
  "guildId": "1375687159423696927",
  "name": "🚀 START HERE",
  "position": 0,
  "reason": "Task 2: Channel Architecture - New onboarding category"
})
```

**Expected Output**:
```
Successfully created category "🚀 START HERE" with ID: [NEW_CATEGORY_ID]
```

**Store the ID**: `START_HERE_CAT_ID = [returned ID]`

---

### Phase 3: Create #welcome Channel in START HERE

```bash
mcp__discord-mcp__discord_create_text_channel({
  "guildId": "1375687159423696927",
  "name": "welcome",
  "parent": "[START_HERE_CAT_ID]",
  "topic": "Welcome to AI Tinkerers - Start here for an overview",
  "reason": "Task 2: Onboarding channel"
})
```

**Expected Output**: Channel created successfully

---

### Phase 4: Create #rules Channel in START HERE

```bash
mcp__discord-mcp__discord_create_text_channel({
  "guildId": "1375687159423696927",
  "name": "rules",
  "parent": "[START_HERE_CAT_ID]",
  "topic": "Community guidelines and server rules",
  "reason": "Task 2: Rules reference channel"
})
```

**Expected Output**: Channel created successfully

---

### Phase 5: Reposition All Categories

Execute these in order (Discord will auto-adjust positions):

```bash
# Position 1: Claude Hub
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[CLAUDE_HUB_CAT_ID]",
  "position": 1,
  "reason": "Task 2: Repositioning"
})

# Position 2: Community
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[COMMUNITY_CAT_ID]",
  "position": 2,
  "reason": "Task 2: Repositioning"
})

# Position 3: AI Tools
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[AI_TOOLS_CAT_ID]",
  "position": 3,
  "reason": "Task 2: Repositioning"
})

# Position 4: Security
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[SECURITY_CAT_ID]",
  "position": 4,
  "reason": "Task 2: Repositioning"
})

# Position 5: Learning
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[LEARNING_CAT_ID]",
  "position": 5,
  "reason": "Task 2: Repositioning"
})

# Position 6: Resources
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[RESOURCES_CAT_ID]",
  "position": 6,
  "reason": "Task 2: Repositioning"
})

# Position 7: Development
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[DEVELOPMENT_CAT_ID]",
  "position": 7,
  "reason": "Task 2: Repositioning"
})

# Position 8: Voice
mcp__discord-mcp__discord_edit_category({
  "categoryId": "[VOICE_CAT_ID]",
  "position": 8,
  "reason": "Task 2: Repositioning"
})

# Position 9: Equinum Archive
mcp__discord-mcp__discord_edit_category({
  "categoryId": "1450067173832659036",
  "position": 9,
  "reason": "Task 2: Repositioning"
})
```

---

### Phase 6: Update Channel Topics

Execute all topic updates (these are all `discord_edit_channel` calls):

#### Claude Hub Channels
```bash
# notifications
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[notifications_ID]",
  "topic": "Bot notifications and system messages",
  "reason": "Task 2: Topic update"
})

# ideas
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[ideas_ID]",
  "topic": "Share AI ideas and project concepts",
  "reason": "Task 2: Topic update"
})

# project-status
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[project-status_ID]",
  "topic": "Project status updates and progress",
  "reason": "Task 2: Topic update"
})

# research
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[research_ID]",
  "topic": "AI research discussions and findings",
  "reason": "Task 2: Topic update"
})

# tasks
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[tasks_ID]",
  "topic": "Task assignments and tracking",
  "reason": "Task 2: Topic update"
})

# shipped
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[shipped_ID]",
  "topic": "Celebrate completed projects and ships",
  "reason": "Task 2: Topic update"
})
```

#### Community Channels
```bash
# general
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[general_ID]",
  "topic": "General discussion and announcements",
  "reason": "Task 2: Topic update"
})
```

#### AI Tools Channels
```bash
# prompts
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[prompts_ID]",
  "topic": "Share and discuss AI prompts",
  "reason": "Task 2: Topic update"
})

# ai-projects
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[ai-projects_ID]",
  "topic": "AI project ideas and demonstrations",
  "reason": "Task 2: Topic update"
})

# bots-scripts
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[bots-scripts_ID]",
  "topic": "AI bots and automation scripts",
  "reason": "Task 2: Topic update"
})

# ai-feeds
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[ai-feeds_ID]",
  "topic": "AI news and updates",
  "reason": "Task 2: Topic update"
})
```

#### Security Channels
```bash
# security
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[security_ID]",
  "topic": "Security discussions and tools",
  "reason": "Task 2: Topic update"
})

# vuln-research
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[vuln-research_ID]",
  "topic": "Vulnerability research and analysis",
  "reason": "Task 2: Topic update"
})

# osint
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[osint_ID]",
  "topic": "Open source intelligence techniques",
  "reason": "Task 2: Topic update"
})
```

#### Learning Channels
```bash
# teaching
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[teaching_ID]",
  "topic": "Learning resources and educational content",
  "reason": "Task 2: Topic update"
})

# learning-logs
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[learning-logs_ID]",
  "topic": "Share your learning journey",
  "reason": "Task 2: Topic update"
})

# resources (in Learning)
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[learning_resources_ID]",
  "topic": "Curated learning materials",
  "reason": "Task 2: Topic update"
})
```

#### Resources Channels
```bash
# news
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[news_ID]",
  "topic": "AI and tech industry news",
  "reason": "Task 2: Topic update"
})

# industry
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[industry_ID]",
  "topic": "Industry insights and trends",
  "reason": "Task 2: Topic update"
})

# tool-spotlight
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[tool-spotlight_ID]",
  "topic": "Featured AI tools and platforms",
  "reason": "Task 2: Topic update"
})
```

#### Development Channels
```bash
# git
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[git_ID]",
  "topic": "Git and version control",
  "reason": "Task 2: Topic update"
})

# code-snippets
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[code-snippets_ID]",
  "topic": "Share code snippets and examples",
  "reason": "Task 2: Topic update"
})

# debug
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[debug_ID]",
  "topic": "Debugging and troubleshooting",
  "reason": "Task 2: Topic update"
})
```

#### Voice Channels
```bash
# voice-lounge
mcp__discord-mcp__discord_edit_channel({
  "channelId": "[voice-lounge_ID]",
  "topic": "Voice chat lounge for community hangouts",
  "reason": "Task 2: Topic update"
})
```

#### Equinum Archive Channels
```bash
# class-recordings
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067235426144286",
  "topic": "Archived class recordings (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# class-resources
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067237577822310",
  "topic": "Course materials and resources (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# webinar-resources
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067239817445479",
  "topic": "Webinar recordings and notes (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# zoom-chat-logs
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067242397077567",
  "topic": "Archived chat logs (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# 2025-class-resources
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067245140279388",
  "topic": "2025 class resources (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# evening-class-resources
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067248197931028",
  "topic": "Evening class materials (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})

# in-class-content
mcp__discord-mcp__discord_edit_channel({
  "channelId": "1450067250508726454",
  "topic": "In-person class summaries (Equinum Alumni)",
  "reason": "Task 2: Topic update"
})
```

---

## Verification Steps

After execution, verify using MCP tools:

```bash
# Verify final structure
mcp__discord-mcp__discord_get_server_info({
  "guildId": "1375687159423696927"
})
```

**Verification Checklist**:
- [ ] 10 categories present (START HERE + 9 existing)
- [ ] Categories in correct order (0-9)
- [ ] #welcome and #rules visible in START HERE
- [ ] Claude Hub at position 1
- [ ] All 33 text channels + 1 voice channel present
- [ ] All channel topics updated (silent - no messages sent)

---

## Task Completion

Once verification passes:

```bash
# Mark Task 2 as complete
mcp__task-master-ai__set_task_status({
  "id": "2",
  "status": "done",
  "projectRoot": "/home/anombyte/Projects/in-progress/DiscordMCP"
})
```

---

## Error Recovery

If any step fails:

1. **Identify the failed step** from error message
2. **Retry the step** - most Discord operations are idempotent
3. **Check Category Positions**: If repositioning conflicts, verify current positions with `discord_get_server_info`
4. **Rollback if needed**: Delete new category/channels and re-run

---

## Notes

- **Silent Mode**: No messages sent to any channels
- **Non-Destructive**: All existing content preserved
- **Idempotent**: Can re-run without side effects
- **No Role Changes**: Member permissions unchanged
- **Archive Safe**: Equinum alumni content untouched
