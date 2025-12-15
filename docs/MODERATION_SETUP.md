# Moderation Infrastructure Setup Guide

This document describes the moderation setup for the AI Tinkerers Discord server.

## Overview

The moderation infrastructure consists of:
- **🛡️ Mod Zone Category**: Dedicated space for moderation activities
- **#mod-logs Channel**: Automatic logging of moderation actions
- **#mod-chat Channel**: Private discussion space for moderators
- **Moderator Role**: With full moderation permissions

## Setup Instructions

### Prerequisites

Before running the setup:
1. Ensure `DISCORD_TOKEN` is set in `.env`
2. Bot must have Administrator permissions on the guild
3. Bot must be in the guild

### Running Setup

```bash
# Set the Discord token
export DISCORD_TOKEN="your_token_here"

# Run the setup script
node setup-moderation.mjs
```

Expected output:
```
Connected to guild: AI Tinkerers
[1/4] Creating 🛡️ Mod Zone category...
✅ Category created: 🛡️ Mod Zone (ID: xxxxxxxxxx)
[2/4] Creating #mod-logs channel...
✅ mod-logs created (ID: xxxxxxxxxx)
[3/4] Creating #mod-chat channel...
✅ mod-chat created (ID: xxxxxxxxxx)
[4/4] Creating Moderator role...
✅ Moderator role created (ID: xxxxxxxxxx)

✅ MODERATION INFRASTRUCTURE SETUP COMPLETE
```

## Manual Configuration

After running the setup script, complete these manual steps:

### 1. Configure #mod-logs Permissions

Make #mod-logs visible only to Admin/Moderators:

1. Right-click #mod-logs channel
2. Select "Edit Channel" → "Permissions"
3. For `@everyone`: Set "View Channel" to ❌ (DENY)
4. Click "+ Add Role" → Select "Moderator"
5. For "Moderator" role: Set "View Channel" to ✅ (ALLOW)
6. Save changes

**Result**: Only moderators can see moderation logs

### 2. Configure #mod-chat Permissions

Make #mod-chat private to moderators:

1. Right-click #mod-chat channel
2. Select "Edit Channel" → "Permissions"
3. For `@everyone`: Set "View Channel" to ❌ (DENY)
4. Click "+ Add Role" → Select "Moderator"
5. For "Moderator" role: Set "Send Messages" to ✅ (ALLOW)
6. Save changes

**Result**: Only moderators can access mod discussion

### 3. Assign Moderators

Add members to the Moderator role:

1. Go to Server Settings → Roles
2. Find "Moderator" role
3. Click the role, go to "Members"
4. Click "Add Members"
5. Search for and select moderators
6. Confirm

Or:
1. Right-click a member
2. Select "Roles"
3. Toggle "Moderator" role

## Moderation Tools

### Available Tools

The MCP server provides these moderation tools:

| Tool | Purpose | Permission |
|------|---------|-----------|
| `discord_kick_member` | Kick a member | KickMembers |
| `discord_ban_user` | Ban a user | BanMembers |
| `discord_unban_user` | Unban a user | BanMembers |
| `discord_timeout_member` | Mute (timeout) a member | ModerateMembers |
| `discord_remove_timeout` | Remove mute | ModerateMembers |
| `discord_list_bans` | View banned users | ViewAuditLog |
| `discord_warn_user` | Send warning to user | N/A |
| `discord_get_audit_logs` | View audit log | ViewAuditLog |
| `discord_get_moderation_logs` | View mod-specific logs | ViewAuditLog |

### Example Usage

#### Warn a User

```
discord_warn_user(
  guildId: "1375687159423696927",
  userId: "user_snowflake_id",
  reason: "Spamming links",
  channelId: "mod_logs_channel_id"  // Optional
)
```

#### Timeout a Member

```
discord_timeout_member(
  guildId: "1375687159423696927",
  userId: "user_snowflake_id",
  durationMinutes: 60,  // 1 hour
  reason: "Harassment"
)
```

#### Ban a User

```
discord_ban_user(
  guildId: "1375687159423696927",
  userId: "user_snowflake_id",
  reason: "Hate speech",
  deleteMessageDays: 7  // Delete 7 days of messages
)
```

#### View Moderation Logs

```
discord_get_moderation_logs(
  guildId: "1375687159423696927",
  limit: 50
)
```

## Moderation Workflow

### Standard Process

1. **Warning** (via DM + #mod-logs)
   - Use `discord_warn_user` with channelId
   - Logs to #mod-logs automatically
   - User receives DM with reason

2. **Timeout** (mute for period)
   - Use `discord_timeout_member`
   - 1 hour for minor issues
   - 24 hours for serious issues
   - Max is 28 days

3. **Kick** (remove from server)
   - Use `discord_kick_member`
   - Member can rejoin later
   - Use for repeated violations

4. **Ban** (permanent removal)
   - Use `discord_ban_user`
   - Use for severe violations
   - Member cannot rejoin

### Decision Tree

```
Violation Detected
    ↓
First Time?
    ├─ Yes → Send Warning + Log to #mod-logs
    │        Wait 24 hours
    └─ No → Next step
    ↓
Second Time?
    ├─ Yes → Timeout 24 hours + Log reason
    │        Monitor behavior
    └─ No → Next step
    ↓
Third Time?
    ├─ Yes → Kick from server
    │        Can appeal
    └─ No → Possible ban
    ↓
Severe Violations?
    ├─ Hate Speech → Ban immediately
    ├─ Harassment → Ban immediately
    ├─ Illegal Content → Ban immediately
    └─ Other → Follow warning path
```

## #mod-logs Format

Messages posted to #mod-logs by `discord_warn_user`:

```
⚠️ User Warning
User: @UserName (ID: 123456789)
Warned By: MCP Bot
Reason: Spamming links
Timestamp: 2025-12-16T14:30:00Z
```

Manual log entries (moderators should post):

```
🚨 [ACTION] - Timeout 24hrs
User: @BadUser (ID: 123456789)
Moderator: @YourName
Reason: Continued spam after warning
Duration: 24 hours
Timestamp: 2025-12-16T14:35:00Z
```

## Moderator Best Practices

### Communication

1. **Private First**: DM warnings before public action
2. **Clear Reason**: Explain why action was taken
3. **Policy Reference**: Link to specific guideline violated
4. **Appeal Path**: "You can appeal to senior mods"

### Consistency

1. **Document Everything**: Log all actions in #mod-logs
2. **Apply Rules Equally**: Same violation = same response
3. **Context Matters**: Consider intent vs. impact
4. **Review Past Actions**: Check member history

### Escalation

1. **Uncertain?**: Ask other mods before taking action
2. **Serious Issues**: Consult leadership immediately
3. **Appeals**: Give fair hearing to user explanations
4. **Reversals**: If action was wrong, fix it quickly

## Roles & Permissions

### Moderator Role

```
✅ Manage Messages
✅ Kick Members
✅ Ban Members
✅ Moderate Members (timeout)
✅ Manage Channels
✅ Manage Roles
✅ View Audit Log
✅ Manage Guild
```

### Admin Role (if separate)

```
✅ All Moderator permissions
✅ All Guild permissions
✅ Manage server settings
✅ Manage members
✅ Manage channels/categories
```

## Troubleshooting

### Bot Can't Moderate Member

**Issue**: "Missing permissions or member has higher role"

**Solution**:
- Ensure Moderator role is BELOW the member's roles
- Roles at same level or higher can't be moderated by bot
- Move Moderator role higher in hierarchy

### #mod-logs Not Receiving Messages

**Issue**: No automated logs appearing

**Solution**:
- Verify bot has "Send Messages" in #mod-logs
- Check role permissions aren't blocking bot
- Ensure channel ID is correct in tool calls

### User Can't Be Warned

**Issue**: DM fails, channel message succeeds

**Solution**:
- User likely has DMs disabled
- Still post to #mod-logs for record
- Follow up with public message if needed

## Channel Visibility

### For Everyone
- Announcement about guidelines
- Link to #mod-logs summary (if applicable)
- Appeal process info

### For Moderators Only (#mod-chat)
- Ongoing decisions
- Pattern analysis
- Appeals discussion
- Strategy & updates

### For Admins Only (if needed)
- Senior moderator discussions
- Policy changes
- Escalations

## Regular Tasks

### Daily
- Monitor reports/appeals
- Review #mod-logs for patterns
- Check audit log for suspicious activity

### Weekly
- Team sync on difficult cases
- Review moderation metrics
- Update guidelines if needed

### Monthly
- Full audit log review
- Ban/kick appeal reviews
- Team feedback & improvements

## Resources

- **Community Guidelines**: `/docs/COMMUNITY_GUIDELINES.md`
- **Appeals Form**: Set up Google Form (recommended)
- **Moderation Handbook**: Create detailed procedures doc
- **MCP Tools**: See `/src/toolList.ts` for all available tools

## Questions?

For moderation questions:
1. Check #mod-chat
2. Ask senior moderators
3. Review these docs
4. Escalate to leadership if needed

---

**Last Updated**: December 2025
**Moderation Team**: Volunteers maintaining community standards
**Report Issues**: DM any moderator or use appeals process
