# Channel Topic Updates - Quick Reference

**Guild:** AI Tinkerers (1375687159423696927)
**Task:** 6 - Content Strategy
**Status:** Ready for Implementation

---

## Copy-Paste Topics

### 1. #ai-feeds
**Channel ID:** 1375687929753505903

```
Feed aggregation and AI news roundup. Share automated tool feeds, AI-generated summaries, or curated news sources. What works: RSS feeds, newsletter links, AI news summaries.
```

---

### 2. #news
**Channel ID:** 1375687977857978469

```
Industry news, AI research breakthroughs, and important announcements. Share articles, research papers, and emerging trends. What works: News links with summaries, breaking AI/tech news, research papers.
```

---

### 3. #tool-spotlight
**Channel ID:** 1375688008489111602

```
Weekly feature: Discover and discuss AI tools & platforms. Share tool reviews, tutorial links, and implementation experiences. What works: Tool reviews, tutorials, integration guides, discoveries.
```

---

## How to Apply

### Method 1: Discord Mobile/Web/Desktop
1. Right-click on channel name → "Edit Channel"
2. Scroll to "Topic" field
3. Clear existing text (if any)
4. Paste the topic from above
5. Click "Save Changes"

### Method 2: Command Line Script
```bash
cd /home/anombyte/Projects/in-progress/DiscordMCP
export DISCORD_TOKEN="your-bot-token"
npm run build
npx ts-node scripts/update-channel-topics.ts
```

### Method 3: Direct Script (if compiled)
```bash
node dist/scripts/update-channel-topics.js
```

---

## Verification

After updating, confirm:
- [ ] Topic appears below channel name
- [ ] Text is not truncated
- [ ] Mobile view shows correctly (scroll left in sidebar on mobile)
- [ ] Can still post messages in channel

---

## Documentation Files

- **Full details:** See `CHANNEL_TOPICS_UPDATE_GUIDE.md`
- **Content strategy:** See `CONTENT_STRATEGY.md`
- **Publishing calendar:** See `content-calendar-draft.md`
- **Implementation script:** See `scripts/update-channel-topics.ts`

---

**Last Updated:** 2025-12-16
**Status:** Ready to implement
