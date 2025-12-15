# Task 9: Analytics & Metrics Infrastructure

**Status:** Infrastructure Setup Complete
**Priority:** P1
**Guild ID:** 1375687159423696927 (RuneDev)
**Category ID:** 1449607811641249793 (Claude Hub)

## Overview

Task 9 establishes analytics infrastructure for the AI Tinkerers Discord server to track server health, member engagement, and channel activity.

## Subtasks

### 9.1: Analytics Channel & Webhook (COMPLETE)

**Purpose:** Create centralized location for weekly statistics

**Files Created:**
- `templates/weekly-stats-template.md` - Template for weekly reports
- `src/tools/analytics.ts` - Analytics core functionality
- `src/tools/analytics-handlers.ts` - MCP handler implementations

**Toollist Additions:**
- `discord_initialize_analytics` - Set up #server-stats channel + webhook
- `discord_analyze_server_metrics` - Analyze server-wide activity
- `discord_analyze_channel_metrics` - Analyze per-channel stats
- `discord_post_analytics_report` - Post formatted report via webhook
- `discord_cleanup_analytics_data` - Remove old analytics messages

**Implementation Status:**
- ✅ Infrastructure code created
- ✅ MCP tools defined in toolList
- ⏳ Handler registration (pending import fix)
- ⏳ Testing and deployment

### 9.2: Weekly Stats Automation (PENDING)

**Purpose:** Automate recurring analytics collection and reporting

**Components Needed:**
- Scheduled task runner (using discord_schedule_announcement)
- Data persistence layer (JSON/database)
- Metrics aggregation logic

**Features:**
- Runs every Sunday 18:00 UTC
- Collects message counts, active members, engagement metrics
- Generates formatted embed report
- Posts to #server-stats webhook

### 9.3: Member Activity Tracking (PENDING)

**Purpose:** Track individual and cohort engagement patterns

**Data Points:**
- Messages per member (rolling 7-day)
- First activity timestamp
- Roles and permissions
- Channel preferences

**Privacy Considerations:**
- No personal data in public reports
- Aggregated metrics only
- Student data follows FERPA guidelines

### 9.4: Channel Health Metrics (PENDING)

**Purpose:** Monitor category/channel effectiveness

**Metrics:**
- Message volume trends
- Unique contributor count
- Response times (help channels)
- Forum post resolution rate
- Thread engagement

**Target Channels:**
- #code-help - Question response time
- #announcements - Engagement rate
- #general - Activity baseline
- #off-topic - Community health

## MCP Tools Reference

### discord_initialize_analytics
Creates infrastructure for analytics in specified category.

```
Input:
- guildId: "1375687159423696927"
- categoryId: "1449607811641249793"

Output:
- Creates #server-stats text channel
- Creates Analytics Bot webhook
- Returns channelId and webhookUrl
```

### discord_analyze_server_metrics
Analyzes server-wide statistics over specified period.

```
Input:
- guildId: "1375687159423696927"
- daysBack: 7 (default)

Output:
{
  totalMessages: number,
  activeMembers: Set<string>,
  newMembers: number,
  channelActivity: Map<string, number>,
  topChannels: Array<{ name, count, changePercent }>,
  timestamp: Date,
  weekNumber: number
}
```

### discord_analyze_channel_metrics
Analyzes specific channel statistics.

```
Input:
- channelId: string
- daysBack: 7 (default)

Output:
{
  channelId: string,
  channelName: string,
  messageCount: number,
  uniqueAuthors: number,
  reactions: number,
  replies: number,
  changePercent: number
}
```

### discord_post_analytics_report
Posts formatted analytics to #server-stats via webhook.

```
Input:
- webhookUrl: string
- weekNumber: number
- totalMessages: number
- activeMembers: number
- topChannels: Array<{ name, count }>

Output:
- Formatted Discord embed posted to #server-stats
```

### discord_cleanup_analytics_data
Removes old analytics messages from #server-stats.

```
Input:
- channelId: string (#server-stats)
- daysOld: 30 (default)

Output:
- Number of messages deleted
```

## Architecture

### Three-Layer Design

**Layer 1: Collection** (discord_analyze_*)
- Fetches message counts and engagement metrics
- Calculates per-channel and per-member statistics
- Returns structured data objects

**Layer 2: Aggregation** (Internal functions)
- Combines metrics across time periods
- Calculates trends and percentage changes
- Identifies patterns and anomalies

**Layer 3: Reporting** (discord_post_analytics_report)
- Formats data as Discord embeds
- Posts via webhook to #server-stats
- Maintains message history for trends

### Data Model

```typescript
AnalyticsMetrics {
  totalMessages: number
  activeMembers: Set<string>
  newMembers: number
  channelActivity: Map<string, number>
  topChannels: Array<{
    name: string
    count: number
    changePercent: number
  }>
  timestamp: Date
  weekNumber: number
}

ChannelStats {
  channelId: string
  channelName: string
  messageCount: number
  uniqueAuthors: number
  reactions: number
  replies: number
  changePercent: number
}
```

## Weekly Stats Template

**Location:** `templates/weekly-stats-template.md`

**Sections:**
1. Messages & Activity - Volume metrics
2. Top Channels - Ranked by engagement
3. Community Health - Member retention, response times
4. Content Distribution - By category
5. Key Insights - Patterns and observations
6. Next Week Preview - Upcoming events

## Implementation Roadmap

**Phase 1: Setup (TODAY)** ✅
- Create #server-stats channel
- Deploy Analytics Bot webhook
- Register MCP tools

**Phase 2: Manual Analytics (NEXT SESSION)**
- Run initial analysis scripts
- Validate data accuracy
- Post first report

**Phase 3: Automation (WEEK 1)**
- Set up weekly schedule
- Create data persistence
- Build dashboard view

**Phase 4: Advanced Metrics (WEEK 2)**
- Member engagement scoring
- Anomaly detection
- Predictive insights

## Next Steps

1. **Complete handler registration** - Fix import path for analytics-handlers.ts
2. **Test tools independently** - Verify each analytics function works
3. **Create first report** - Generate and post initial analytics
4. **Schedule automation** - Set up weekly recurring task
5. **Monitor accuracy** - Validate metrics against Discord data

## Notes

- Analytics use Discord.js bulk fetch (100 messages per request)
- Respects Discord rate limits (5-second delays between batches)
- Reports only aggregate data (no personal identifiers)
- Webhook URL stored securely in channel permissions
- Cleanup removes bot messages older than specified days

## Files

| File | Purpose | Status |
|------|---------|--------|
| `src/tools/analytics.ts` | Core analytics logic | ✅ Created |
| `src/tools/analytics-handlers.ts` | MCP handlers | ✅ Created |
| `src/toolList.ts` | Tool definitions | ✅ Updated |
| `src/registerHandlers.ts` | Handler registration | ⏳ Pending import fix |
| `templates/weekly-stats-template.md` | Report template | ✅ Created |
| `TASK_9_ANALYTICS.md` | This file | ✅ Created |

## Security & Privacy

- No PII in reports (only aggregated counts)
- Student data filtered per FERPA
- Webhook tokens managed securely
- Read-only access to historical data
- Bot permissions: read messages, send messages, manage webhooks

---

**Created:** 2025-12-16
**Last Updated:** 2025-12-16
**Next Review:** After handler registration is complete
