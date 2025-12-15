# Moderator Quick Reference

Quick guide for common moderation tasks.

## When Someone Violates Guidelines

### Tier 1: Warning
- **Action**: Send warning via DM
- **Tool**: `discord_warn_user`
- **Log To**: #mod-logs
- **Wait**: 24 hours before escalation
- **Use For**: First offense, minor issues

### Tier 2: Timeout (Mute)
- **Action**: Prevent member from sending messages
- **Tool**: `discord_timeout_member`
- **Duration**: 1 hour (minor) to 24 hours (major)
- **Max**: 28 days
- **Log To**: #mod-logs
- **Use For**: Continued violations after warning

### Tier 3: Kick
- **Action**: Remove from server (can rejoin)
- **Tool**: `discord_kick_member`
- **Log To**: #mod-logs
- **Note**: Member can rejoin, consider ban for serious
- **Use For**: Repeated violations, serious behavior

### Tier 4: Ban
- **Action**: Remove permanently (cannot rejoin)
- **Tool**: `discord_ban_user`
- **Delete Messages**: 1-7 days (your choice)
- **Log To**: #mod-logs
- **Appeals**: User can appeal after 48 hours
- **Use For**: Severe violations, spam, illegal content

## Quick Decision Chart

```
Spam/off-topic?          → Warning + timeout if repeated
Harassment?              → Kick or ban (depends on severity)
Hate speech?             → Ban immediately
Illegal content?         → Ban immediately
Scam/phishing?           → Ban immediately
Arguing with mods?       → Warning → timeout if continued
Spoilers/NSFW?           → Warn + delete if severe
Ban evasion?             → Ban alt account immediately
```

## Common Scenarios

### Spammer in General Chat

1. **Send Warning**: "Please stop spamming links. Next step is timeout."
2. **Tool**: `discord_warn_user` (reason: "Spam")
3. **Wait**: If continues within 1 hour...
4. **Timeout**: `discord_timeout_member` (60 minutes)
5. **Log**: Post in #mod-logs

### User Being Rude

1. **First Time**: DM warning
   ```
   "Hey, your message to @User was rude.
   Let's keep it respectful.
   Community guidelines: [link]"
   ```
2. **If Continues**: 1-hour timeout
3. **If Still Continues**: Kick or ban

### New Member Asking Good Questions

1. **Don't moderate!** This is fine
2. **Encourage** them to keep asking
3. **Help answer** if you can

### Controversial but Respectful Discussion

1. **Allow it** - Community learns from discussion
2. **Monitor** for rule breaks (harassment, hate speech)
3. **Move to Thread** if getting too heated
4. **Only intervene** if someone violates guidelines

## Tool Commands (Quick Reference)

### Warn a User

```
discord_warn_user(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  reason: "Reason here",
  channelId: "mod_logs_id"
)
```

### Timeout (Mute) a User

```
discord_timeout_member(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  durationMinutes: 60,     // or 1440 for 24 hours
  reason: "Reason here"
)
```

### Remove Timeout (Unmute)

```
discord_remove_timeout(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  reason: "Reason here"
)
```

### Kick a User

```
discord_kick_member(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  reason: "Reason here"
)
```

### Ban a User

```
discord_ban_user(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  reason: "Reason here",
  deleteMessageDays: 7     // optional: 0-7
)
```

### Unban a User

```
discord_unban_user(
  guildId: "1375687159423696927",
  userId: "their_user_id",
  reason: "Reason here"
)
```

### Check Bans

```
discord_list_bans(
  guildId: "1375687159423696927",
  limit: 100
)
```

### View Moderation History

```
discord_get_moderation_logs(
  guildId: "1375687159423696927",
  limit: 50
)
```

## Rules Summary

✅ **Allowed**:
- Questions about AI
- Sharing projects
- Respectful disagreement
- Off-topic chat in #off-topic
- Commercial content with value

❌ **Not Allowed**:
- Harassment/hate speech → Ban
- NSFW content → Delete + warn
- Spam/scams → Timeout/ban
- Sharing credentials → Warn + delete
- Illegal content → Ban
- Ban evasion → Ban alt

## De-escalation Tips

If someone is upset with moderation:

1. **Stay Calm**: Don't match their energy
2. **Explain Decision**: "Rule X says Y, you did Z"
3. **Acknowledge Feelings**: "I understand you're frustrated"
4. **Offer Appeal**: "You can appeal in 48 hours"
5. **Don't Argue**: "Let's discuss in #mod-chat"

## Red Flags

⚠️ **Watch For**:
- User suddenly recruiting others (scam?)
- Unusual invite links (phishing?)
- Strange bots joining (infiltration?)
- Rapid message spam (automation?)
- Coordinated harassment (raids?)

→ **Action**: Alert other mods immediately

## User IDs

Need to find someone's ID?

1. **Right-click their message**
2. **Select "Copy User ID"**
3. **Paste when needed**

Or mention them and Discord will show ID:
```
discord_warn_user(
  userId: "@Username"  // This works too
)
```

## When Unsure

**Ask in #mod-chat first!**

- "Is this spam or legitimate discussion?"
- "Should we warn or timeout?"
- "Does this violate guidelines?"

Getting it right is more important than being fast.

## Common Mistakes to Avoid

❌ **Don't**:
- Moderate friends differently
- Escalate without warning (unless severe)
- Post mod discussion in public
- Use personal insults
- Abuse timeout as a joke
- Miss context (read full conversation)

✅ **Do**:
- Be consistent
- Give warnings first (unless severe)
- Log everything
- Assume good intent initially
- Get context before acting
- Ask for help when unsure

## Appealing Decisions

If mod is unsure about their own decision:

1. **Ask other mods first**
2. **Post in #mod-chat** for discussion
3. **Consider reversing** if consensus says so
4. **Explain to user** - "We reviewed and..."

## Moderator Support

- **#mod-chat**: Daily questions & discussions
- **Team Sync**: Weekly (if scheduled)
- **Other Mods**: DM for advice anytime
- **Leadership**: For appeals & escalations

---

**Last Updated**: December 2025
**Guild**: AI Tinkerers (1375687159423696927)
**Tools**: Available in MCP server
**Questions?**: Ask in #mod-chat or DM a moderator
