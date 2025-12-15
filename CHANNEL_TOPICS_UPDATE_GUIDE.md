# Channel Topics Update Guide - Task 6

**Guild:** AI Tinkerers (RuneDev - 1375687159423696927)
**Date:** 2025-12-16
**Task:** Update content channel topics for clarity and discoverability

---

## Channels to Update

### 1. #ai-feeds
**Channel ID:** 1375687929753505903
**Current Topic:** (not set)
**Category:** Resources

**New Topic:**
```
Feed aggregation and AI news roundup. Share automated tool feeds,
AI-generated summaries, or curated news sources.
What works: RSS feeds, newsletter links, AI news summaries
Keep discussions on-topic for feed discovery
```

**Full Topic Text (250 chars max):**
> Feed aggregation and AI news roundup. Share automated tool feeds, AI-generated summaries, or curated news sources. What works: RSS feeds, newsletter links, AI news summaries.

---

### 2. #news
**Channel ID:** 1375687977857978469
**Current Topic:** (not set)
**Category:** Resources

**New Topic:**
```
Industry news, AI research breakthroughs, and important announcements.
Share articles, research papers, and emerging trends in AI.
What works: News links with summaries, breaking AI/tech news, research papers
Verified sources only
```

**Full Topic Text (250 chars max):**
> Industry news, AI research breakthroughs, and important announcements. Share articles, research papers, and emerging trends. What works: News links with summaries, breaking AI/tech news, research papers.

---

### 3. #tool-spotlight
**Channel ID:** 1375688008489111602
**Current Topic:** (not set)
**Category:** Resources

**New Topic:**
```
Weekly feature: Discover and discuss AI tools & platforms.
Share tool reviews, tutorial links, and implementation experiences.
What works: Tool reviews, tutorials, integration guides, discoveries
One tool per week for featured spotlight
```

**Full Topic Text (250 chars max):**
> Weekly feature: Discover and discuss AI tools & platforms. Share tool reviews, tutorial links, and implementation experiences. What works: Tool reviews, tutorials, integration guides, discoveries.

---

## How to Update Topics

### Option 1: Discord Client (Manual)
1. Right-click channel name → Edit Channel
2. Find "Topic" field
3. Paste the new topic text
4. Click "Save Changes"
5. Verify topic appears below channel name

### Option 2: MCP Discord Server
1. Ensure Discord bot is logged in
2. Use `discord_edit_channel` tool:

```json
{
  "channelId": "1375687929753505903",
  "topic": "Feed aggregation and AI news roundup. Share automated tool feeds, AI-generated summaries, or curated news sources. What works: RSS feeds, newsletter links, AI news summaries."
}
```

### Option 3: Discord.js Script
Located in project root: `update-topics.js`
Requires: `DISCORD_TOKEN` environment variable set

```bash
export DISCORD_TOKEN="your-bot-token"
node update-topics.js
```

### Option 4: Slash Command
If bot slash commands are updated, could use:
```
/edit-channel #ai-feeds topic:"Feed aggregation and AI news..."
```

---

## Verification Checklist

After updating each channel:

- [ ] Topic appears below channel name in channel header
- [ ] Topic is readable (not truncated)
- [ ] Channel is still functional for posting messages
- [ ] No permission errors in audit log
- [ ] Mobile client displays topic correctly

---

## Topic Design Rationale

### Structure
Each topic includes:
1. **Purpose** (1 sentence): What is the channel for?
2. **Content Type** (1-2 sentences): What should be posted?
3. **Guidelines** (2-3 items): What works / what doesn't
4. **Special Notes** (if any): Unique expectations for this channel

### Length
- **Total:** ~150-200 characters (fits most Discord displays)
- **Mobile:** Fits in 2-3 lines
- **Desktop:** Single line or wrapping to 2 lines

### Tone
- **Friendly but clear:** Welcoming to new members
- **Specific:** Actionable guidance, not vague
- **Inclusive:** Makes it clear what's welcome

### Discovery
- **Front-loaded keywords:** "Feed aggregation," "Industry news," "Tool reviews"
- **Scannable:** Uses structure (purpose → guidelines)
- **Keyword SEO:** Helps members understand when to use which channel

---

## Related Documentation

- **Content Strategy:** `CONTENT_STRATEGY.md` - Full strategy document
- **Content Calendar:** `content-calendar-draft.md` - Publishing schedule
- **MCP Tools:** `src/toolList.ts` - Available Discord tools
- **Tool Handler:** `src/tools/tools.ts` - Implementation details

---

## Implementation Status

### Completed
- [x] Topic copy written for all 3 channels
- [x] Content strategy document created
- [x] Content calendar draft created
- [x] Implementation guide documented (this file)

### Pending
- [ ] Topics updated in Discord (via client or MCP)
- [ ] Verification on all platforms (mobile, desktop, web)
- [ ] Announce new channel purposes to community
- [ ] Monitor engagement post-update

### Next Steps
1. Update topics (preferred: Discord client GUI to avoid auth issues)
2. Post announcement in #general explaining channel purposes
3. Monitor #ai-feeds, #news, #tool-spotlight for improved relevance
4. Collect feedback from community on clarity
5. Refine topics based on 2-week usage data

---

## Notes

- **Discord Topic Limit:** 2048 characters max per channel
- **Current Topics:** All 3 channels have no topic set
- **Best Practice:** Keep topics under 200 characters for readability
- **Update Frequency:** Review quarterly, especially after major community feedback
- **Archive:** Consider tagging topics with version info if updated frequently

